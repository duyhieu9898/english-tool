import { Plan, today } from './dayPlan.js';
import { LearningMinute } from './activityTime.js';
import { CurriculumProgress } from '../models/LearningModels.js';
import { creditDay, dayComplete } from './completion.js';

const midnight = (day) => Date.parse(day + 'T00:00:00+07:00');
const shift = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);

export function summarizeCalendar(plans, records, activity, day, now) {
  const days = {};
  const entry = (date) => (days[date] ??= { seconds: 0 });
  const lastActive = new Map();
  for (const row of activity) {
    const date = shift('1970-01-01', row._id.date);
    if (date > day) continue;
    entry(date).seconds += row.seconds;
    lastActive.set(date + '/' + row._id.key, row.last * 1000);
  }
  const states = new Map(records.map((r) => [r.curriculumVersion + '/' + r.sessionKey, r]));
  const assigned = new Set(plans.flatMap((p) => p.items.map((i) => p.day + '/' + i.id)));
  const yesterday = shift(day, -1);
  let pending = false;
  for (const plan of plans) {
    const required = plan.items.filter((i) => !i.optional);
    const done = new Set();
    let mayFinish = plan.day === yesterday && now < midnight(day) + 3600000;
    for (const item of required) {
      const record = states.get(plan.curriculumVersion + '/' + item.sessionKey);
      const step = item.completionRule === 'finish' ? 'finish' : (item.stepId ?? item.id);
      const at = item.offsetDays
        ? record?.reviews?.find((r) => r.offset === item.offsetDays)?.submittedAt
        : record?.submissions?.find((s) => s.stepId === step)?.submittedAt;
      const key = (item.offsetDays ? 'review:' : 'study:') + item.id;
      const active = lastActive.get(plan.day + '/' + key);
      // Explicit reassignment to the next day takes ownership of that day's submission.
      const grace =
        active != null &&
        active >= Math.floor(+plan.createdAt / 1000) * 1000 &&
        !assigned.has(shift(plan.day, 1) + '/' + item.id);
      if (
        at &&
        +at >= +plan.createdAt &&
        creditDay(grace && active < +at ? new Date(active) : new Date(at), new Date(at)) ===
          plan.day
      )
        done.add(item.id);
      else if (!grace || at) mayFinish = false;
    }
    const complete = dayComplete({
      requiredIds: required.map((i) => i.id),
      completedIds: done,
      closed: plan.closed,
    });
    Object.assign(entry(plan.day), {
      complete,
      done: done.size,
      required: required.length,
      minutes: plan.minutes,
    });
    if (mayFinish && !complete && required.length) pending = true;
  }
  const completed = Object.keys(days)
    .filter((d) => days[d].complete)
    .sort();
  let best = 0,
    run = 0,
    prev;
  for (const date of completed) {
    run = prev && shift(prev, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  const current =
    prev === day || prev === yesterday || (pending && prev === shift(day, -2)) ? run : 0;
  return { day, days, current, best, pending, total: completed.length };
}

export async function studyCalendar(profileId) {
  const day = today();
  const [plans, records, activity] = await Promise.all([
    Plan.find({ profileId, day: { $lte: day } })
      .select('-changes')
      .lean(),
    CurriculumProgress.find({ profileId, level: 'A1' })
      .select(
        'sessionKey curriculumVersion submissions.stepId submissions.submittedAt reviews.offset reviews.submittedAt',
      )
      .lean(),
    LearningMinute.aggregate([
      { $match: { profileId } },
      { $project: { minute: 1, slots: { $objectToArray: '$slots' } } },
      { $unwind: '$slots' },
      {
        $group: {
          _id: {
            date: { $floor: { $divide: [{ $add: ['$minute', 420] }, 1440] } },
            key: '$slots.v',
          },
          seconds: { $sum: 1 },
          last: { $max: { $add: [{ $multiply: ['$minute', 60] }, { $toInt: '$slots.k' }] } },
        },
      },
    ]),
  ]);
  const summary = summarizeCalendar(plans, records, activity, day, Date.now());
  const closed = plans.filter((p) => !p.closed && summary.days[p.day].complete);
  if (closed.length)
    await Plan.bulkWrite(
      closed.map((p) => ({
        updateOne: {
          filter: { _id: p._id, version: p.version },
          update: { $set: { closed: true } },
        },
      })),
    );
  return summary;
}
