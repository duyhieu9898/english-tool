import mongoose from 'mongoose';
import { curriculum } from './curriculum.js';
import { dayComplete } from './completion.js';

const formatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
export const today = () => formatter.format(new Date());
// Mongo's unique _id serializes first assignment even before secondary indexes build.
export const Plan = mongoose.model(
  'DailyStudyPlan',
  new mongoose.Schema({
    _id: String,
    day: String,
    profileId: String,
    version: Number,
    curriculumVersion: String,
    minutes: Number,
    items: [mongoose.Schema.Types.Mixed],
    createdAt: Date,
    closed: Boolean,
    changes: [mongoose.Schema.Types.Mixed],
  }),
);

export function selectTasks(course, minutes, day, retained = []) {
  const used = new Set(retained.map((i) => i.id));
  const sessions = course.chapters.flatMap((c) => c.sessions);
  const chapter = course.chapters.find((c) => c.sessions.some((s) => !s.completed));
  const queue = [];
  for (const session of chapter?.sessions ?? []) {
    if (session.completed) continue;
    if (!session.units?.length) break;
    for (const u of session.units) {
      if (!used.has(u.id) && !session.completedUnitIds?.includes(u.id))
        queue.push({ ...u, sessionKey: session.key });
    }
    if (session.assessment) break;
  }
  const reviews = course.reviews
    .filter((r) => !r.result && r.due <= day)
    .sort((a, b) => a.due.localeCompare(b.due) || a.sessionKey.localeCompare(b.sessionKey))
    .flatMap((r) => {
      const unit = sessions
        .find((s) => s.key === r.sessionKey)
        ?.reviewUnits?.find((u) => u.offsetDays === r.offset);
      return unit && !used.has(unit.id)
        ? [{ ...unit, sessionKey: r.sessionKey, title: 'Ôn +' + r.offset + ' ngày · ' + r.title }]
        : [];
    });
  const items = [];
  let total = retained.reduce((sum, i) => sum + i.estimatedMinutes, 0);
  function add(item) {
    const next = total + item.estimatedMinutes;
    if ((items.length || retained.length) && Math.abs(next - minutes) >= Math.abs(total - minutes))
      return false;
    items.push(item);
    total = next;
    return true;
  }
  // Reserve the first study unit so overdue reviews cannot crowd out new work.
  const ongoing = sessions.find((s) => s.key === course.currentKey)?.started;
  if (queue.length && !retained.length) add(queue.shift());
  let reviewMinutes = retained.reduce((sum, i) => sum + (i.offsetDays ? i.estimatedMinutes : 0), 0);
  for (const review of reviews) {
    if (chapter && reviewMinutes + review.estimatedMinutes > Math.max(10, minutes / 4)) break;
    if (!add(review)) break;
    reviewMinutes += review.estimatedMinutes;
  }
  if (!retained.length && !ongoing && items.length > 1 && !items[0].offsetDays && reviewMinutes)
    items.push(items.shift());
  for (const unit of queue) if (!add(unit)) break;
  return items;
}

export async function readPlan(profileId, course, day) {
  const plan = await Plan.findById(profileId + ':' + day).lean();
  if (!plan) return null;
  return withProgress(plan, course);
}
function withProgress(plan, course) {
  const { day } = plan;
  const completedIds = new Set();
  if (course.curriculumVersion === plan.curriculumVersion) {
    for (const c of course.chapters)
      for (const s of c.sessions) for (const id of s.completedUnitIds ?? []) completedIds.add(id);
    for (const r of course.reviews)
      if (r.result?.submittedAt) completedIds.add(r.sessionKey + '.review' + r.offset);
  }
  const items = plan.items.map((item) => ({ ...item, done: completedIds.has(item.id) }));
  return {
    day,
    minutes: plan.minutes,
    version: plan.version,
    curriculumVersion: plan.curriculumVersion,
    items,
    estimatedMinutes: items.reduce((sum, i) => sum + i.estimatedMinutes, 0),
    complete: dayComplete({
      requiredIds: items.filter((i) => !i.optional).map((i) => i.id),
      completedIds,
      closed: plan.closed,
    }),
  };
}

export async function assignPlan(profileId, day, minutes) {
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return 400;
  if (day !== today()) return 409;
  const _id = profileId + ':' + day;
  const existing = await Plan.findById(_id).lean();
  if (existing) return existing.minutes === minutes ? 200 : 409;
  const course = await curriculum(profileId, true);
  if (!course) return 503;
  const items = selectTasks(course, minutes, day);
  if (!items.length) return 422;
  if (day !== today()) return 409;
  try {
    await Plan.create({
      _id,
      profileId,
      day,
      minutes,
      version: 1,
      curriculumVersion: course.curriculumVersion,
      items,
      createdAt: new Date(),
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
    return (await Plan.findById(_id).lean())?.minutes === minutes ? 200 : 409;
  }
  return 200;
}

// Only schedule metadata changes. Submissions and drafts keep their original unit keys.
export function resizeTasks(plan, course, minutes) {
  const { items, complete, day } = plan;
  const finished = items.filter((i) => i.done);
  const spent = finished.reduce((sum, i) => sum + i.estimatedMinutes, 0);
  const current = course.chapters
    .flatMap((c) => c.sessions)
    .find((s) => s.key === course.currentKey);
  const activeId = current?.started
    ? current.units?.find((u) => !current.completedUnitIds?.includes(u.id))?.id
    : null;
  const active = items.find((i) => !i.done && i.id === activeId);
  const closed = complete || (finished.some((i) => !i.optional) && spent >= minutes);
  if (minutes > plan.minutes) {
    const extra = selectTasks(course, minutes, day, items);
    return { closed, items: [...items, ...extra.map((i) => ({ ...i, optional: closed }))] };
  }
  const keep = new Set(finished.map((i) => i.id));
  let total = spent;
  if (active) {
    keep.add(active.id);
    total += active.estimatedMinutes;
  }
  for (const item of items) {
    if (keep.has(item.id)) continue;
    const next = total + item.estimatedMinutes;
    if (
      total >= minutes ||
      (total > spent && Math.abs(next - minutes) >= Math.abs(total - minutes))
    )
      break;
    keep.add(item.id);
    total = next;
  }
  return {
    closed,
    items: items
      .filter((i) => keep.has(i.id))
      .map((i) => (closed && !i.done ? { ...i, optional: true } : i)),
  };
}

function replay(plan, { requestId, minutes, version }) {
  const previous = plan?.changes?.find((c) => c.requestId === requestId);
  if (!previous) return null;
  return previous.minutes === minutes && previous.version === version ? 200 : 409;
}
export async function revisePlan(profileId, body) {
  const { day, minutes, version, requestId } = body;
  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440 ||
    !Number.isSafeInteger(version) ||
    version < 1 ||
    typeof requestId !== 'string' ||
    !/^[a-zA-Z0-9_-]{8,64}$/.test(requestId)
  )
    return 400;
  if (day !== today()) return 409;
  const _id = profileId + ':' + day;
  const plan = await Plan.findById(_id).lean();
  const prior = replay(plan, body);
  if (prior) return prior;
  if (plan?.version !== version) return 409;
  if (plan.minutes === minutes) return 400;
  const course = await curriculum(profileId, true);
  if (!course) return 503;
  if (course.curriculumVersion !== plan.curriculumVersion || today() !== day) return 409;
  const updated = resizeTasks(withProgress(plan, course), course, minutes);
  const result = await Plan.updateOne(
    { _id, version },
    {
      $set: {
        minutes,
        closed: updated.closed,
        items: updated.items.map((item) => {
          const snapshot = { ...item };
          delete snapshot.done;
          return snapshot;
        }),
      },
      $inc: { version: 1 },
      $push: {
        changes: {
          version,
          requestId,
          minutes,
          at: new Date(),
          previousMinutes: plan.minutes,
          previousItems: plan.items,
        },
      },
    },
  );
  if (result.modifiedCount) return 200;
  return replay(await Plan.findById(_id).lean(), body) ?? 409;
}
