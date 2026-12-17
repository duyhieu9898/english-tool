import { reviewPrompts } from './reviewPrompts.js';
import { completionHint, guidedCompletions, isComplete } from './completion.js';
import { reviewSchedule } from './guidedLearning.js';
import { stepsFor } from './a11Steps.js';
import { CurriculumChapter } from '../models/CurriculumChapter.js';
import { CurriculumProgress } from '../models/LearningModels.js';

const selection = { level: 'A1', curriculumVersion: '1.2' };
const ordered = (a, b) => a.order - b.order;

export async function curriculum(profileId, forAssignment = false) {
  const [rows, progress] = await Promise.all([
    CurriculumChapter.find(selection)
      .select(
        'curriculumVersion order title estimatedMinutes optionalMinutes minutesByActivity sessions.key sessions.order sessions.title sessions.estimatedMinutes sessions.instructions sessions.assessmentSteps sessions.units sessions.reviewUnits activities.type activities.sessionOrders activities.optional',
      )
      .sort({ order: 1 })
      .lean(),
    CurriculumProgress.find({ profileId, ...selection })
      .select('sessionKey completedAt source submissions.stepId reviews')
      .lean(),
  ]);
  if (!rows.length || rows.some((row) => !row.sessions?.length)) return null;
  const states = new Map(progress.map((item) => [item.sessionKey, item]));
  const reviews = [];
  const chapters = rows.map((row) => {
    const sessions = row.sessions.sort(ordered).map((session) => {
      const state = states.get(session.key);
      const activities = row.activities.filter(
        (a) => !a.optional && a.sessionOrders.includes(session.order),
      );
      const guided = stepsFor(row, session);
      const completedSteps = new Set(state?.submissions?.map((s) => s.stepId));
      const units = session.units ?? [];
      const done = guided
        ? guidedCompletions(units, state?.submissions ?? [])
        : units.filter((u) => completedSteps.has(u.id)).map((u) => u.id);
      if (session.key === 'A1.1.s3' || session.reviewUnits?.length) {
        for (const review of reviewSchedule(state, session.reviewUnits)) {
          reviews.push({
            ...review,
            sessionKey: session.key,
            title: session.title,
            prompt: reviewPrompts[session.key]?.[review.offset === 2 ? 0 : 1],
          });
        }
      }
      return {
        ...(forAssignment && {
          units,
          reviewUnits: session.reviewUnits,
          assessment: Boolean(
            session.assessmentSteps?.length || activities.some((a) => a.type === 'Tự kiểm'),
          ),
        }),
        ...(units.length && {
          unitCount: units.length,
          nextUnitId: state?.completedAt ? undefined : units[done.length]?.id,
          completedUnitIds: done,
          ...(!guided && state && !state.completedAt && { currentUnit: units[done.length] }),
        }),
        key: session.key,
        order: session.order,
        title: session.title,
        estimatedMinutes: session.estimatedMinutes,
        ...(guided && (!state?.completedAt || state.source === 'guided')
          ? {
              steps: guided.map((step) => step.title),
              stepIndex: guided.findIndex((step) => !completedSteps.has(step.id)),
            }
          : {}),
        started: Boolean(state),
        completed: Boolean(state?.completedAt),
        reviewAnchor: activities.some((a) => a.type === 'Ôn'),
        types: [...new Set(activities.filter((a) => a.type !== 'Ôn').map((a) => a.type))],
      };
    });
    return {
      id: row._id,
      title: row.title,
      order: row.order,
      estimatedMinutes: row.estimatedMinutes,
      optionalMinutes: row.optionalMinutes,
      reviewMinutes: row.minutesByActivity?.['Ôn'] ?? 0,
      sessions,
    };
  });
  const sessions = chapters.flatMap((chapter) => chapter.sessions);
  const current = sessions.find((session) => !session.completed);
  return {
    ...selection,
    reviews,
    chapters,
    currentKey: current?.key ?? null,
    sessionCount: sessions.length,
    estimatedMinutes: chapters.reduce((sum, c) => sum + c.estimatedMinutes, 0),
    optionalMinutes: chapters.reduce((sum, c) => sum + c.optionalMinutes, 0),
  };
}

export async function chapterDetail(id) {
  const row = await CurriculumChapter.findOne({ ...selection, _id: id })
    .select('sessions activities reviewOffsetsDays')
    .lean();
  if (!row?.sessions?.length) return null;
  return {
    id: row._id,
    sessions: row.sessions.sort(ordered).map((session) => ({
      ...session,
      ...(session.units && {
        units: session.units.map((unit) => ({
          ...unit,
          ...(unit.completionRule && { completionHint: completionHint(unit.completionRule) }),
        })),
      }),
    })),
    activities: row.activities,
    reviewOffsetsDays: row.reviewOffsetsDays,
  };
}

export async function updateSession(profileId, sessionKey, action) {
  const plan = await curriculum(profileId);
  const session = plan?.chapters.flatMap((c) => c.sessions).find((s) => s.key === sessionKey);
  if (!session) return 404;
  // A delayed retry must never advance the next session.
  if (session.completed) return 200;
  if (plan.currentKey !== sessionKey) return 409;
  const filter = { ...selection, profileId, sessionKey };
  if (action === 'start') {
    await CurriculumProgress.updateOne(
      filter,
      { $setOnInsert: { startedAt: new Date() } },
      { upsert: true },
    );
  } else {
    if (!session.started || session.steps || session.unitCount) return 409;
    await CurriculumProgress.updateOne(
      { ...filter, completedAt: null },
      { $set: { completedAt: new Date(), source: 'self-reported' } },
    );
  }
  return 200;
}

// A unit's published ID is also the idempotency key for a first completion.
export async function completeUnit(profileId, key, body) {
  const { unitId, confirmed, answer } = body;
  if (
    typeof unitId !== 'string' ||
    confirmed !== true ||
    (answer !== undefined && (typeof answer !== 'string' || answer.length > 1500))
  )
    return 400;
  const filter = { ...selection, profileId, sessionKey: key };
  const [chapter, record] = await Promise.all([
    CurriculumChapter.findOne({ ...selection, _id: key.split('.s')[0] }).lean(),
    CurriculumProgress.findOne(filter).lean(),
  ]);
  const session = chapter?.sessions.find((s) => s.key === key);
  const unit = session?.units?.find((u) => u.id === unitId);
  if (!unit) return 404;
  if (!record || stepsFor(chapter, session)) return 409;
  const values = { confirmed: true, ...(answer?.trim() && { answer: answer.trim() }) };
  const prior = record.submissions?.find((s) => s.stepId === unitId);
  if (prior) return prior.values.answer === values.answer ? 200 : 409;
  if (
    record.completedAt ||
    !isComplete(unit, { unitId, confirmed, firstAttemptRecorded: Boolean(values.answer) })
  )
    return 409;
  const index = record.submissions?.length ?? 0;
  if (session.units[index]?.id !== unitId) return 409;
  const submittedAt = new Date();
  const update = {
    $push: {
      submissions: {
        stepId: unitId,
        submittedAt,
        source: 'self',
        values,
        title: unit.title,
        estimatedMinutes: unit.estimatedMinutes,
      },
    },
  };
  if (index === session.units.length - 1)
    update.$set = { source: 'self-reported', completedAt: submittedAt };
  const saved = await CurriculumProgress.updateOne(
    { ...filter, completedAt: null, ['submissions.' + index]: { $exists: false } },
    update,
  );
  if (saved.modifiedCount) return 200;
  const existing = await CurriculumProgress.findOne({
    ...filter,
    'submissions.stepId': unitId,
  }).lean();
  return existing &&
    existing.submissions.find((s) => s.stepId === unitId).values.answer === values.answer
    ? 200
    : 409;
}
