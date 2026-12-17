import { studyCalendar } from '../services/studyCalendar.js';
import { revisePlan, assignPlan, readPlan, today } from '../services/dayPlan.js';
import { recordTime,weekTime,getPosition,putPosition } from '../services/activityTime.js';
import { readFile } from "node:fs/promises";
import { studyHistory, guidedWork, submitStep, submitReview } from '../services/guidedLearning.js';
import { curriculum, chapterDetail, completeUnit, updateSession } from '../services/curriculum.js';
import { Router } from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { LearningAssignment, LearningAttempt } from '../models/LearningModels.js';
import { curriculumPilot, getLearningContent, todayContent } from '../services/learningContent.js';

const router = Router();
const timezone = 'Asia/Ho_Chi_Minh';
const dateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' });
const attemptIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const cookieName = 'lingome_learning';

router.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});

function readProfile(req) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`));
  const id = cookie?.slice(cookieName.length + 1);
  return id && attemptIdPattern.test(id) ? id : null;
}

function getProfile(req, res) {
  const existing = readProfile(req);
  if (existing) return existing;
  const id = randomUUID();
  res.cookie(cookieName, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || process.env.VERCEL === '1',
    maxAge: 365 * 24 * 60 * 60 * 1000,
  });
  return id;
}

router.get('/positions/:key',async(req,res)=>{
 res.json(await getPosition(getProfile(req,res),req.params.key));
});
router.put('/positions/:key',async(req,res)=>{
 res.sendStatus(await putPosition(getProfile(req,res),req.params.key,req.body??{}));
});

router.put('/activity-time',async(req,res)=>{
 res.sendStatus(await recordTime(getProfile(req,res),req.body?.samples));
});
router.get('/activity-time',async(req,res)=>{
 const profileId=readProfile(req);
 res.json(profileId?await weekTime(profileId):{});
});

router.patch('/curriculum/day', async (req, res) => {
  res.sendStatus(await revisePlan(getProfile(req, res), req.body ?? {}));
});

router.put('/curriculum/day', async (req, res) => {
  res.sendStatus(await assignPlan(getProfile(req, res), req.body?.day, req.body?.minutes));
});

router.get('/curriculum', async (req, res) => {
  const profileId = getProfile(req, res);
  const day = today();
  const plan = await curriculum(profileId);
  if (!plan) return res.status(503).json({ error: 'A1 curriculum unavailable' });
  res.json({ ...plan, day, dayPlan: await readPlan(profileId, plan, day) });
});

router.get('/curriculum/calendar', async (req, res) => {
  res.json(await studyCalendar(getProfile(req, res)));
});

router.get('/curriculum/progress', async (req,res)=>{
  res.json(await studyHistory(readProfile(req)));
});

router.get('/songs/:id', async (req,res) => {
  const { id } = req.params;
  if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return res.sendStatus(404);
  try {
    const file = new URL(`../../lyrloop.local/lessons/${id}.json`, import.meta.url);
    const { videoId, title, artist, cues } = JSON.parse(await readFile(file, 'utf8'));
    if (videoId !== id) return res.sendStatus(404);
    res.json({ id, title, artist, cues: cues.map(({ start, end, en, vi, lineIpa, explanation }) =>
      ({ start, end, en, vi, lineIpa, explanation })) });
  } catch (error) {
    if (error.code === 'ENOENT') return res.sendStatus(404);
    throw error;
  }
});

router.get('/songs',async (_req,res)=>{
  try {
    const songs=JSON.parse(await readFile(new URL('../../lyrloop.local/catalog.json',import.meta.url),'utf8'));
    res.json(songs.map(({id,title,artist,estimatedMinutes,completionRule})=>({id,title,artist,estimatedMinutes,completionRule})));
  } catch(error) {
    if(error.code!=='ENOENT') throw error;
    res.json([]);
  }
});

router.get('/curriculum/chapters/:id', async (req, res) => {
  const chapter = await chapterDetail(req.params.id);
  if (!chapter) return res.sendStatus(404);
  res.json(chapter);
});

router.put('/curriculum/sessions/:key', async (req, res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.sendStatus(401);
  const action = req.body?.action;
  if (!['start', 'complete'].includes(action)) return res.sendStatus(400);
  const status = await updateSession(profileId, req.params.key, action);
  res.sendStatus(status);
});

router.put('/curriculum/sessions/:key/unit',async(req,res)=>{
 const profileId=readProfile(req);
 if(!profileId)return res.sendStatus(401);
 res.sendStatus(await completeUnit(profileId,req.params.key,req.body??{}));
});

router.get('/curriculum/sessions/:key/work', async (req,res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.sendStatus(401);
  const work = await guidedWork(profileId, req.params.key);
  if (!work) return res.sendStatus(404);
  res.json(work);
});

router.put('/curriculum/sessions/:key/work', async (req,res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.sendStatus(401);
  if (typeof req.body?.attemptId !== 'string' || !attemptIdPattern.test(req.body.attemptId)) return res.sendStatus(400);
  res.sendStatus(await submitStep(profileId, req.params.key, req.body));
});

router.put('/curriculum/reviews/:offset', async (req,res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.sendStatus(401);
  res.sendStatus(await submitReview(profileId, Number(req.params.offset), req.body ?? {}));
});

async function getOrInsert(Model, id, fields) {
  try {
    return await Model.findOneAndUpdate(
      { _id: id },
      { $setOnInsert: fields },
      { upsert: true, returnDocument: 'after' },
    ).lean();
  } catch (error) {
    if (error.code === 11000) {
      const saved = await Model.findById(id).lean();
      if (saved) return saved;
    }
    throw error;
  }
}

function publicAttempt({ id, source, submittedAt, answers, results, score, total }) {
  return { id, source, submittedAt, answers, results, score, total };
}

function assign(profileId, timestamp, content) {
  const studyDate = dateFormatter.format(timestamp);
  const id = createHash('sha256').update(`${profileId}:${studyDate}:0`).digest('hex');
  return getOrInsert(LearningAssignment, id, {
    profileId, studyDate, timezone, episodeId: content.episodeId, revision: content.revision,
  });
}

function findAssignment(req) {
  const profileId = readProfile(req);
  return profileId ? LearningAssignment.findOne({ _id: req.params.taskId, profileId }).lean() : null;
}

async function sendAssignment(res, assignment, legacyTaskId) {
  if (!assignment) return res.status(404).json({ error: 'Study task not found' });
  const content = getLearningContent(assignment);
  if (!content) return res.status(409).json({ error: 'Lesson revision unavailable' });
  const attempts = await LearningAttempt.find({ taskId: assignment._id }).sort({ submittedAt: 1, _id: 1 }).lean();

  return res.json({
    task: {
      id: assignment._id,
      studyDate: assignment.studyDate,
      timezone: assignment.timezone,
      episodeId: assignment.episodeId,
      revision: assignment.revision,
      title: content.title,
      skill: content.skill,
      ...(content.passage && { passage: content.passage, translation: content.translation }),
      warmup: content.warmup,
      questions: content.questions.map(({ id, prompt, options }) => ({ id, prompt, options })),
    },
    attempts: attempts.map(publicAttempt),
    ...(legacyTaskId && { legacyTaskId }),
  });
}

function validAnswers(content, answers) {
  return answers && typeof answers === 'object' && !Array.isArray(answers)
    && Object.keys(answers).length === content.questions.length
    && content.questions.every(({ id, options }) => options.some((option) => option.id === answers[id]));
}

function storeAttempt({ taskId, id, content, answers, submittedAt, source }) {
  const results = Object.fromEntries(content.questions.map(({ id, correctOptionId, explanation, objective }) => [
    id, { objective, correct: answers[id] === correctOptionId, correctOptionId, explanation },
  ]));

  return getOrInsert(LearningAttempt, `${taskId}:${id}`, {
    id,
    taskId,
    episodeId: content.episodeId,
    revision: content.revision,
    skill: content.skill,
    mode: `${content.skill}-comprehension`,
    source,
    submittedAt,
    answers,
    results,
    score: Object.values(results).filter(({ correct }) => correct).length,
    total: content.questions.length,
  });
}

async function importLegacy(profileId, legacy) {
  if (legacy?.revision !== 1 || typeof legacy.submittedAt !== 'string' || !Array.isArray(legacy.answers)) return;
  const timestamp = Date.parse(legacy.submittedAt);
  const content = getLearningContent({ episodeId: 'voa-hello-im-anna', revision: 1 });
  if (!Number.isFinite(timestamp) || timestamp > Date.now() || legacy.answers.length !== content.questions.length) return;
  if (!legacy.answers.every((answer) => Number.isInteger(answer))) return;
  const answers = Object.fromEntries(content.questions.map(({ id, options }, index) => [id, options[legacy.answers[index]]?.id]));
  if (!validAnswers(content, answers)) return;

  const task = await assign(profileId, timestamp, content);
  if (task.episodeId !== content.episodeId || task.revision !== content.revision) return;
  await storeAttempt({
    taskId: task._id, id: 'legacy-voa-v1', content, answers,
    submittedAt: new Date(timestamp), source: 'legacy-browser',
  });
  return task._id;
}

router.post('/today', async (req, res) => {
  const profileId = getProfile(req, res);
  const assignment = await assign(profileId, Date.now(), todayContent);
  const legacyTaskId = await importLegacy(profileId, req.body?.legacyAttempt);
  return sendAssignment(res, assignment, legacyTaskId);
});

function curriculumTaskId(profileId, unitId) {
  return createHash('sha256').update(`${profileId}:curriculum:${unitId}`).digest('hex');
}

async function getCurriculumUnits(profileId) {
  const ids = curriculumPilot.map(({ id }) => curriculumTaskId(profileId, id));
  const [assignments, firstAttempts] = await Promise.all([
    LearningAssignment.find({ _id: { $in: ids }, profileId }).lean(),
    LearningAttempt.aggregate([
      { $match: { taskId: { $in: ids } } },
      { $sort: { taskId: 1, submittedAt: 1, _id: 1 } },
      { $group: { _id: '$taskId', first: { $first: '$$ROOT' } } },
    ]),
  ]);
  return curriculumPilot.map(({ id, content }, index) => {
    const task = assignments.find(({ _id }) => _id === ids[index]);
    const first = firstAttempts.find(({ _id }) => _id === ids[index])?.first;
    return {
      id, episodeId: content.episodeId, title: content.title, skill: content.skill,
      ...(task && { taskId: task._id, startedOn: task.studyDate }),
      ...(first && {
        completedOn: dateFormatter.format(first.submittedAt),
        firstScore: { score: first.score, total: first.total },
      }),
    };
  });
}

async function previousPilotTask(profileId) {
  const [task] = await LearningAssignment.aggregate([
    { $match: { profileId, unitId: null, episodeId: todayContent.episodeId } },
    { $sort: { studyDate: -1 } },
    { $lookup: {
      from: LearningAttempt.collection.name,
      localField: '_id',
      foreignField: 'taskId',
      pipeline: [{ $limit: 1 }, { $project: { _id: 1 } }],
      as: 'attempts',
    } },
    { $match: { 'attempts.0': { $exists: true } } },
    { $limit: 1 },
    { $project: { _id: 1 } },
  ]);
  return task?._id;
}

router.get('/curriculum/trials', async (req, res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.json({ units: [] });
  const [units, legacyTaskId] = await Promise.all([
    getCurriculumUnits(profileId), previousPilotTask(profileId),
  ]);
  res.json({ units, legacyTaskId });
});

router.post('/plan', async (req, res) => {
  const profileId = getProfile(req, res);
  const localDate = dateFormatter.format(Date.now());
  const date = new Date(`${localDate}T00:00:00Z`);
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - weekday + 1);
  const weekStart = date.toISOString().slice(0, 10);
  await importLegacy(profileId, req.body?.legacyAttempt);
  const [units, legacyTaskId] = await Promise.all([getCurriculumUnits(profileId), previousPilotTask(profileId)]);
  const next = units.find(({ completedOn }) => !completedOn);
  const completedToday = units.filter(({ completedOn }) => completedOn === localDate).length;
  return res.json({
    localDate, timezone, isStudyDay: weekday <= 5, completedToday,
    completedThisWeek: units.filter(({ completedOn }) => completedOn >= weekStart && completedOn <= localDate).length,
    state: !next ? 'finished' : next.taskId ? 'in-progress' : completedToday ? 'done-today' : weekday <= 5 ? 'ready' : 'rest-day',
    units, nextUnitId: next?.id, legacyTaskId,
  });
});

router.put('/plan/units/:unitId', async (req, res) => {
  const profileId = readProfile(req);
  if (!profileId) return res.status(404).json({ error: 'Study profile not found' });
  const unit = curriculumPilot.find(({ id }) => id === req.params.unitId);
  if (!unit) return res.status(404).json({ error: 'Study unit not found' });
  const taskId = curriculumTaskId(profileId, unit.id);
  const existing = await LearningAssignment.findById(taskId).lean();
  if (existing) return res.json({ taskId });

  const units = await getCurriculumUnits(profileId);
  if (units.some(({ taskId: assignedId }) => assignedId === taskId)) return res.json({ taskId });
  if (units.find(({ completedOn }) => !completedOn)?.id !== unit.id) {
    return res.status(409).json({ error: 'Finish the current unit first' });
  }
  await getOrInsert(LearningAssignment, taskId, {
    profileId, studyDate: dateFormatter.format(Date.now()), timezone,
    unitId: unit.id, episodeId: unit.content.episodeId, revision: unit.content.revision,
  });
  return res.json({ taskId });
});

router.get('/tasks/:taskId', async (req, res) => {
  return sendAssignment(res, await findAssignment(req));
});

router.put('/tasks/:taskId/attempts/:attemptId', async (req, res) => {
  const { taskId, attemptId } = req.params;
  if (!attemptIdPattern.test(attemptId)) return res.status(400).json({ error: 'Invalid attempt ID' });
  const assignment = await findAssignment(req);
  if (!assignment) return res.status(404).json({ error: 'Study task not found' });
  const id = attemptId.toLowerCase();
  const saved = await LearningAttempt.findById(`${taskId}:${id}`).lean();
  if (saved) return res.json(publicAttempt(saved));

  const content = getLearningContent(assignment);
  if (!content) return res.status(409).json({ error: 'Lesson revision unavailable' });
  const { answers } = req.body ?? {};
  if (!validAnswers(content, answers)) return res.status(400).json({ error: 'Answer each question using one of its options' });

  const attempt = await storeAttempt({ taskId, id, content, answers, submittedAt: new Date(Date.now()), source: 'assigned' });
  return res.json(publicAttempt(attempt));
});

export default router;
