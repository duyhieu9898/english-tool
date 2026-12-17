import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import app from '../../server.js';
import { authenticatedAgent, clearTestDB, closeTestDB, connectTestDB } from '../utils/dbSetup.js';

const correct = { hometown: 'small-town', apartment: 'c2', roommate: 'marsha' };
const firstId = '16da789a-1849-4c80-b213-99bc33528a11';
const retryId = '5814319a-9313-4bba-8a02-10b56fe0a1e3';

beforeAll(connectTestDB);
beforeEach(clearTestDB);
afterAll(closeTestDB);

test('assigns one task per local study day and keeps an older task accessible', async () => {
  const browser = authenticatedAgent(app);
  const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-14T16:59:59Z'));
  try {
    const first = await browser.post('/learning/today').expect(200);
    const same = await browser.post('/learning/today').expect(200);
    expect(first.body.task).toMatchObject({ studyDate: '2026-12-14', episodeId: 'voa-hello-im-anna', revision: 1 });
    expect(same.body.task.id).toBe(first.body.task.id);
    expect(first.body.task.questions).toHaveLength(3);
    expect(first.body.task.questions[0]).not.toHaveProperty('correctOptionId');
    expect(first.body.task.questions[0]).not.toHaveProperty('explanation');

    clock.mockReturnValue(Date.parse('2026-12-14T17:00:00Z'));
    const next = await browser.post('/learning/today').expect(200);
    expect(next.body.task).toMatchObject({ studyDate: '2026-12-15' });
    expect(next.body.task.id).not.toBe(first.body.task.id);
    await browser.get(`/learning/tasks/${first.body.task.id}`).expect(200);
  } finally {
    clock.mockRestore();
  }
});

test('grades a submission once, persists the answers and keeps the first result when practicing again', async () => {
  const browser = authenticatedAgent(app);
  const { body: { task } } = await browser.post('/learning/today').expect(200);
  const path = `/learning/tasks/${task.id}/attempts`;
  await browser.put(`${path}/${firstId}`).send({ answers: { hometown: 'large-city' } }).expect(400);

  const firstAnswers = { ...correct, apartment: 'b4' };
  const [first, replay] = await Promise.all([
    browser.put(`${path}/${firstId}`).send({ answers: firstAnswers }).expect(200),
    browser.put(`${path}/${firstId}`).send({ answers: firstAnswers }).expect(200),
  ]);
  expect(first.body).toEqual(replay.body);
  expect(first.body).toMatchObject({ id: firstId, score: 2, total: 3, answers: firstAnswers });
  await browser.put(`${path}/${firstId}`).send({ answers: correct }).expect(200, first.body);
  await browser.put(`${path}/${retryId}`).send({ answers: correct }).expect(200);

  const trials = "/learning/curriculum/trials";
  expect((await browser.get(trials).expect(200)).body.legacyTaskId).toBe(task.id);
  await authenticatedAgent(app).get(trials).expect(200, { units: [] });
  const saved = await browser.get(`/learning/tasks/${task.id}`).expect(200);
  expect(saved.body.attempts.map(({ id, score }) => [id, score])).toEqual([[firstId, 2], [retryId, 3]]);
  expect(saved.body.attempts[0].results.apartment).toMatchObject({ correctOptionId: 'c2' });
  expect((await browser.post('/learning/today').expect(200)).body).toEqual(saved.body);
});

test('keeps results private to their browser profile', async () => {
  const owner = authenticatedAgent(app);
  const other = authenticatedAgent(app);
  const { body: { task } } = await owner.post('/learning/today').expect(200);
  const path = `/learning/tasks/${task.id}`;
  await owner.put(`${path}/attempts/${firstId}`).send({ answers: correct }).expect(200);
  expect((await other.post('/learning/today').expect(200)).body.task.id).not.toBe(task.id);
  await other.get(path).expect(404);
  await other.put(`${path}/attempts/${firstId}`).send({ answers: correct }).expect(404);
});

test('preserves the browser pilot date and imports its result only once', async () => {
  const browser = authenticatedAgent(app);
  const legacyAttempt = { answers: [1, 0, 0], submittedAt: '2026-12-14T16:00:00.000Z', revision: 1 };
  const first = await browser.post('/learning/today').send({ legacyAttempt }).expect(200);
  expect(first.body.legacyTaskId).toBeTruthy();
  const saved = await browser.get(`/learning/tasks/${first.body.legacyTaskId}`).expect(200);
  expect(saved.body.task.studyDate).toBe('2026-12-14');
  expect(saved.body.attempts).toMatchObject([{ source: 'legacy-browser', submittedAt: legacyAttempt.submittedAt, score: 2 }]);
  await browser.post('/learning/today').send({ legacyAttempt }).expect(200);
  expect((await browser.get(`/learning/tasks/${first.body.legacyTaskId}`).expect(200)).body).toEqual(saved.body);
});

test('keeps the same curriculum unit across missed days, then allows an explicit second unit on the same day', async () => {
  const browser = authenticatedAgent(app);
  const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-14T03:00:00Z'));
  try {
    const { body: plan } = await browser.post('/learning/plan').expect(200);
    expect(plan).toMatchObject({ localDate: '2026-12-14', isStudyDay: true, state: 'ready', completedThisWeek: 0 });
    const [listening, reading] = plan.units;
    const start = (id) => browser.put(`/learning/plan/units/${id}`);
    await start(reading.id).expect(409);

    const [opened, duplicate] = await Promise.all([start(listening.id).expect(200), start(listening.id).expect(200)]);
    const { taskId } = opened.body;
    expect(duplicate.body.taskId).toBe(taskId);

    clock.mockReturnValue(Date.parse('2026-12-19T03:00:00Z'));
    const resumed = (await browser.post('/learning/plan').expect(200)).body;
    expect(resumed).toMatchObject({ isStudyDay: false, state: 'in-progress', nextUnitId: listening.id });
    expect(resumed.units[0]).toMatchObject({ taskId, startedOn: '2026-12-14' });
    expect(resumed.units[1]).not.toHaveProperty('taskId');

    await browser.put(`/learning/tasks/${taskId}/attempts/${firstId}`).send({ answers: correct }).expect(200);
    const afterFirst = (await browser.post('/learning/plan').expect(200)).body;
    expect(afterFirst).toMatchObject({ state: 'done-today', completedToday: 1, completedThisWeek: 1, nextUnitId: reading.id });
    expect(afterFirst.units[0]).toMatchObject({ startedOn: '2026-12-14', completedOn: '2026-12-19', firstScore: { score: 3 } });
    expect(afterFirst.units[1]).not.toHaveProperty('taskId');

    const { body: { taskId: readingId } } = await start(reading.id).expect(200);
    const readingTask = (await browser.get(`/learning/tasks/${readingId}`).expect(200)).body.task;
    expect(readingTask).toMatchObject({ skill: 'reading', title: 'My Cozy Home', studyDate: '2026-12-19' });
    expect(readingTask.questions[0]).not.toHaveProperty('correctOptionId');
    await browser.put(`/learning/tasks/${readingId}/attempts/${firstId}`)
      .send({ answers: { rooms: 'three', 'where-tv': 'bedroom', outside: 'garden' } }).expect(200);
    await browser.put(`/learning/tasks/${readingId}/attempts/${retryId}`)
      .send({ answers: { rooms: 'three', 'where-tv': 'living-room', outside: 'garden' } }).expect(200);
    const finished = (await browser.post('/learning/plan').expect(200)).body;
    expect(finished).toMatchObject({ state: 'finished', completedToday: 2, completedThisWeek: 2 });
    expect(finished.units[1].firstScore).toEqual({ score: 2, total: 3 });
    await start(reading.id).expect(200, { taskId: readingId });

    clock.mockReturnValue(Date.parse('2026-12-21T03:00:00Z'));
    expect((await browser.post('/learning/plan').expect(200)).body).toMatchObject({
      state: 'finished', completedToday: 0, completedThisWeek: 0,
    });
  } finally {
    clock.mockRestore();
  }
});

test('shows a rest day and provides access to the previous server pilot result', async () => {
  const browser = authenticatedAgent(app);
  const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-20T03:00:00Z'));
  try {
    const { body: { task } } = await browser.post('/learning/today').expect(200);
    await browser.put(`/learning/tasks/${task.id}/attempts/${firstId}`).send({ answers: correct }).expect(200);
    const { body: plan } = await browser.post('/learning/plan').expect(200);
    expect(plan).toMatchObject({ state: 'rest-day', completedToday: 0, legacyTaskId: task.id });
    const { body: { taskId } } = await browser.put(`/learning/plan/units/${plan.nextUnitId}`).expect(200);
    expect(taskId).not.toBe(task.id);
    expect((await browser.get(`/learning/tasks/${taskId}`).expect(200)).body.attempts).toEqual([]);
  } finally {
    clock.mockRestore();
  }
});
