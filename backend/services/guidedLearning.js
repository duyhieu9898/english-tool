import { withFeedback } from './studyFeedback.js';
import { isDeepStrictEqual } from 'node:util';
import { guidedCompletions } from './completion.js';
import { Lesson } from '../models/ContentModels.js';
import { CurriculumChapter } from '../models/CurriculumChapter.js';
import { CurriculumProgress } from '../models/LearningModels.js';
import { stepsFor, studentCard } from './a11Steps.js';
import { inlineQuestions } from './inlineA1Practice.js';
import { todayContent } from './learningContent.js';

const date = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const anchor = 'A1.1.s3';
const scope = { level: 'A1', curriculumVersion: '1.2' };
const day = (at, offset = 0) => {
  const d = new Date(date.format(at) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
export function reviewSchedule(progress, units) {
  if (!progress?.completedAt || (progress.source !== 'guided' && !units?.length)) return [];
  return (units?.length ? units.map((u) => u.offsetDays) : [2, 7]).map((offset) => {
    const due = day(progress.completedAt, offset);
    const result = progress.reviews?.find((r) => r.offset === offset);
    return { offset, due, available: due <= day(Date.now()), result };
  });
}
function valid(fields, values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return false;
  if (Object.keys(values).some((k) => !fields.some((f) => f.id === k))) return false;
  for (const f of fields) {
    const v = values[f.id];
    if (v === undefined || v === '') {
      if (f.required) return false;
      continue;
    }
    if (f.id === 'help' && f.options && Array.isArray(v)) {
      if (
        v.length < 2 ||
        v.length > f.options.length ||
        v.includes('Không dùng') ||
        new Set(v).size !== v.length ||
        !v.every((x) => f.options.includes(x))
      )
        return false;
      continue;
    }
    if (f.choices) {
      if (
        !Array.isArray(v) ||
        v.length < f.min ||
        v.length > f.max ||
        new Set(v).size !== v.length ||
        v.some((s) => !f.choices.includes(s))
      )
        return false;
      continue;
    }
    if (typeof v !== 'string' || v.length > 1500 || !v.trim()) return false;
    if (f.options && !f.options.includes(v)) return false;
    if (f.kind === 'check' && v !== 'yes') return false;
    if (f.kind === 'number' && (!/^\d{1,4}$/.test(v) || Number(v) < f.min || Number(v) > f.max))
      return false;
  }
  return (
    Boolean(values.correct) === Boolean(values.total) &&
    (!values.total || Number(values.correct) <= Number(values.total))
  );
}

function grade(sessionKey, step, values) {
  const questions = inlineQuestions(sessionKey, step.id);
  if (questions) {
    const normalize = step.id === 'digits'
      ? (value) => value.replace(/[\s-]/g, '')
      : (value) => value.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').toLowerCase();
    const details = questions.map(({ label, options, answer }, index) => {
      const value = values['answer' + index];
      return {
        correct: options ? value === answer : normalize(value) === normalize(answer),
        explanation: label + ' · ' + answer,
      };
    });
    return { source: 'app', score: details.filter((d) => d.correct).length, total: details.length, details };
  }
  if (step.readingCard) {
    const details = studentCard.questions.map(({ id, label, answer }) => ({
      correct: values[id] === answer,
      explanation: label + ' · ' + answer,
    }));
    return { source: 'app', score: details.filter((d) => d.correct).length, total: details.length, details };
  }
  if (step.id === 'excerpt') {
    const details = Object.entries({ sofa: 'living room', bed: 'bedroom', chair: 'bedroom' }).map(
      ([item, room]) => ({ correct: values[item] === room, explanation: item + ' · ' + room }),
    );
    return { source: 'app', score: details.filter((d) => d.correct).length, total: 3, details };
  }
  if (values.initial !== undefined)
    return { source: 'reported', score: Number(values.initial), total: 3 };
  if (step.id === 'anna') {
    const details = todayContent.questions.map((q) => ({
      correct: q.options.find((o) => o.id === q.correctOptionId).label === values[q.id],
      explanation: q.explanation,
    }));
    return {
      source: 'app',
      score: details.filter((d) => d.correct).length,
      total: details.length,
      details,
    };
  }
  return values.total
    ? { source: 'reported', score: Number(values.correct), total: Number(values.total) }
    : { source: 'self' };
}

async function load(profileId, sessionKey) {
  const [chapter, progress] = await Promise.all([
    CurriculumChapter.findOne({ ...scope, _id: sessionKey.split('.s')[0] })
      .select('curriculumVersion sessions activities')
      .lean(),
    CurriculumProgress.findOne({ ...scope, profileId, sessionKey }).lean(),
  ]);
  if (!progress) return;
  const session = chapter?.sessions.find((s) => s.key === sessionKey);
  const steps = stepsFor(chapter, session);
  if (!steps) return;
  if (
    ['A1.7.s15', 'A1.14.s12'].includes(sessionKey) &&
    (session.assessmentSteps?.length !== 4 || !steps[0].source || !steps[2].paragraphs)
  )
    return;
  if (sessionKey === 'A1.4.s1' && !steps[2].source) return;
  for (const step of steps) {
    if (step.id === 'excerpt') {
      const lesson = await Lesson.findOne({ type: 'reading', id: 'a1-reading-9' })
        .select('content')
        .lean();
      const text = lesson?.content ?? '';
      const first = text.match(/My house has three rooms[^]*?We have a soft sofa\./)?.[0];
      const second = text.match(/My bedroom[^]*?I sleep here every night\./)?.[0];
      if (!first || !second) return;
      step.paragraphs = [first, second];
    }
    if (step.id === 'anna')
      step.fields = [
        ...todayContent.questions.map((q) => ({
          id: q.id,
          label: q.prompt,
          options: q.options.map((o) => o.label),
          required: true,
        })),
        ...step.fields,
      ];
    if (step.id === 'recall') {
      const first = await CurriculumProgress.findOne({
        ...scope,
        profileId,
        sessionKey: 'A1.1.s1',
      }).lean();
      const field = step.fields[0];
      field.choices = [
        ...new Set([...(first?.submissions?.[0]?.values.phrases ?? []), ...field.choices]),
      ];
    }
  }
  return { progress, steps, units: session.units, selfCheck: session.selfCheck };
}

export async function guidedWork(profileId, key) {
  const data = await load(profileId, key);
  if (!data) return;
  const { progress, steps, selfCheck } = data;
  return {
    id: progress._id,
    completedUnitIds: guidedCompletions(data.units ?? [], progress.submissions ?? []),
    steps,
    selfCheck,
    submissions: (progress.submissions ?? []).map((result) => withFeedback(key, result)),
    completed: Boolean(progress.completedAt),
    reviews: key === anchor ? reviewSchedule(progress) : [],
  };
}

export async function submitStep(profileId, key, body) {
  const data = await load(profileId, key);
  if (!data) return 404;
  const { progress, steps } = data;
  const { stepId, attemptId, values, retry = false } = body;
  const submissions = progress.submissions ?? [];
  const existing = submissions.find((s) => s.attemptId === attemptId);
  const replay = (prior) => {
    if (!prior || prior.stepId !== stepId || !values || typeof values !== 'object') return 409;
    const normalized = { ...values };
    if (Array.isArray(normalized.help)) normalized.help = normalized.help.join(' · ');
    if (stepId === 'listen' && steps.some((s) => s.id === 'first'))
      normalized.familiar = submissions.find((s) => s.stepId === 'first')?.values.familiar;
    return isDeepStrictEqual(normalized, prior.values) ? 200 : 409;
  };
  if (existing) return replay(existing);
  const step = steps.find((s) => s.id === stepId);
  if (!step || typeof retry !== 'boolean') return 400;
  const previous = submissions.find((s) => s.stepId === stepId);
  if (retry) {
    if (!progress.completedAt || !previous || step.id === 'finish') return 409;
  } else if (
    progress.completedAt ||
    steps.find((s) => !submissions.some((r) => r.stepId === s.id))?.id !== stepId
  )
    return 409;
  if (!valid(step.fields, values)) return 400;
  if (
    step.fields.some((f) => f.id === 'second') &&
    (Number(values.plays) === 2) !== Boolean(values.second)
  )
    return 400;
  const submittedAt = new Date(Date.now());
  const recorded = Array.isArray(values.help)
    ? { ...values, help: values.help.join(' · ') }
    : values;
  const result = { stepId, attemptId, values: recorded, submittedAt, ...grade(key, step, values) };
  if (stepId === 'listen' && steps.some((s) => s.id === 'first')) {
    const first = submissions.find((s) => s.stepId === 'first');
    result.values = { ...recorded, familiar: first.values.familiar };
  }
  const query = { _id: progress._id, profileId, 'submissions.attemptId': { $ne: attemptId } };
  if (!retry) query['submissions.stepId'] = { $ne: stepId };
  const update = { $push: { submissions: result } };
  if (step.id === 'finish') update.$set = { completedAt: submittedAt, source: 'guided' };
  const saved = await CurriculumProgress.updateOne(query, update);
  if (saved.modifiedCount) return 200;
  const latest = await CurriculumProgress.findOne({ _id: progress._id, profileId })
    .select('submissions')
    .lean();
  return replay(latest?.submissions?.find((s) => s.attemptId === attemptId));
}

export async function submitReview(profileId, offset, body) {
  const sessionKey = body.sessionKey ?? anchor;
  if (typeof sessionKey !== 'string') return 400;
  const filter = { ...scope, profileId, sessionKey };
  const chapter = await CurriculumChapter.findOne({
    ...scope,
    _id: sessionKey.split('.s')[0],
  }).lean();
  const units = chapter?.sessions.find((s) => s.key === sessionKey)?.reviewUnits;
  if (sessionKey !== anchor && !units?.length) return 404;
  const progress = await CurriculumProgress.findOne(filter).lean();
  const item = reviewSchedule(progress, units).find((r) => r.offset === offset);
  if (!item?.available) return 409;
  if (
    (body.minutes !== undefined &&
      (!Number.isInteger(body.minutes) || body.minutes < 1 || body.minutes > 1440)) ||
    (sessionKey === anchor
      ? !Number.isInteger(body.remembered) || body.remembered < 0 || body.remembered > 4
      : body.confirmed !== true) ||
    typeof body.help !== 'boolean'
  )
    return 400;
  const result = {
    offset,
    ...(sessionKey === anchor ? { remembered: body.remembered } : { confirmed: true }),
    help: body.help,
    ...(body.minutes !== undefined && { minutes: body.minutes }),
    submittedAt: new Date(Date.now()),
  };
  const written = await CurriculumProgress.updateOne(
    { ...filter, 'reviews.offset': { $ne: offset } },
    { $push: { reviews: result } },
  );
  if (written.modifiedCount) return 200;
  const latest = await CurriculumProgress.findOne(filter).select('reviews').lean();
  const saved = latest?.reviews?.find((r) => r.offset === offset);
  return saved &&
    saved.help === result.help &&
    (saved.minutes ?? undefined) === result.minutes &&
    saved.remembered === result.remembered
    ? 200
    : 409;
}

export async function studyHistory(profileId) {
  if (!profileId) return [];
  const [chapters, records] = await Promise.all([
    CurriculumChapter.find(scope).select('sessions activities curriculumVersion').lean(),
    CurriculumProgress.find({ ...scope, profileId })
      .select('sessionKey submissions reviews startedAt completedAt source')
      .sort({ startedAt: -1 })
      .lean(),
  ]);
  return records.map(
    ({ sessionKey, startedAt, submissions = [], reviews = [], completedAt, source }) => {
      const chapter = chapters.find((c) => c._id === sessionKey.split('.s')[0]);
      const steps = stepsFor(
        chapter,
        chapter?.sessions.find((s) => s.key === sessionKey),
      );
      return {
        sessionKey,
        startedAt,
        completedAt,
        source,
        reviews,
        attempts: submissions.map(
          ({ stepId, submittedAt, source, score, total, values, title }) => ({
            stepId,
            answer: values.answer,
            responses: [
              ...(stepId === 'anna'
                ? todayContent.questions.map((q) => ({ id: q.id, label: q.prompt }))
                : []),
              ...(steps?.find((s) => s.id === stepId)?.fields ?? []),
            ]
              .filter((f) => values[f.id] && f.id !== 'minutes')
              .map((f) => ({
                label: f.label,
                value:
                  f.kind === 'check'
                    ? 'Đã thực hiện'
                    : Array.isArray(values[f.id])
                      ? values[f.id].join(' · ')
                      : values[f.id],
              })),
            title: title ?? steps?.find((s) => s.id === stepId)?.title ?? stepId,
            submittedAt,
            source,
            score,
            total,
            second: values.second,
            firstHelp:
              stepId === 'listen'
                ? submissions.find((s) => s.stepId === 'first')?.values.help
                : undefined,
            writing: [values.criterion0, values.criterion1, values.criterion2].filter(Boolean),
            math: values.math,
            reads: values.reads,
            familiar: values.familiar,
            clarity: values.clarity,
            help: values.help,
            plays: values.plays,
            understanding: values.understanding,
            difficulty: values.difficulty,
            interest: values.interest,
            minutes: stepId === 'finish' && values.minutes ? Number(values.minutes) : undefined,
          }),
        ),
      };
    },
  );
}
