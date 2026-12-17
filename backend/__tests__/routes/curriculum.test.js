import { beforeAll, afterAll, beforeEach, expect, test } from 'vitest';
import app from '../../server.js';
import { CurriculumChapter } from '../../models/CurriculumChapter.js';
import { CurriculumProgress } from '../../models/LearningModels.js';
import { authenticatedAgent, clearTestDB, closeTestDB, connectTestDB } from '../utils/dbSetup.js';

beforeAll(connectTestDB);
beforeEach(clearTestDB);
afterAll(closeTestDB);
const path = '/learning/curriculum';
const session = (key, order) => ({
  key,
  order,
  title: key,
  estimatedMinutes: 30,
  instructions: 'Read the form',
  selfCheck: 'Check your name',
});
async function seed(firstId = 'A1.1') {
  const common = {
    level: 'A1',
    curriculumVersion: '1.2',
    title: 'Example',
    estimatedMinutes: 80,
    optionalMinutes: 15,
    minutesByActivity: { Ôn: 20 },
    activities: [
      { type: 'Ôn', sessionOrders: [2] },
      { type: 'Tự chọn', optional: true, sessionOrders: [] },
    ],
  };
  await CurriculumChapter.create([
    { ...common, _id: 'A1.2', order: 2, sessions: [session('A1.2.s1', 1), session('A1.2.s2', 2)] },
    {
      ...common,
      _id: firstId,
      order: 1,
      sessions: [session(firstId + '.s3', 2), session(firstId + '.s6', 1)],
    },
    { ...common, _id: 'old', order: 3, curriculumVersion: '1.1', sessions: [session('old', 1)] },
  ]);
}
test('reports a missing curriculum instead of marking A1 finished', async () => {
  await authenticatedAgent(app).get(path).expect(503);
});
test('reads ordered summaries with stable keys, includes review once and keeps previews read only', async () => {
  await seed();
  const browser = authenticatedAgent(app);
  const { body } = await browser.get(path).expect(200);
  expect(body).toMatchObject({
    sessionCount: 4,
    currentKey: 'A1.1.s6',
    estimatedMinutes: 160,
    optionalMinutes: 30,
  });
  const first = body.chapters[0];
  expect(first).toMatchObject({ id: 'A1.1', reviewMinutes: 20 });
  expect(first.sessions.map((s) => s.key)).toEqual(['A1.1.s6', 'A1.1.s3']);
  expect(first.sessions[0]).not.toHaveProperty('instructions');
  expect(first.sessions[1].reviewAnchor).toBe(true);
  const preview = await browser.get(path + '/chapters/A1.2').expect(200);
  expect(preview.body.sessions[0].instructions).toBe('Read the form');
  await browser.get(path + '/chapters/old').expect(404);
  expect(await CurriculumProgress.countDocuments()).toBe(0);
});
test('isolates profiles, resumes, rejects jumps and only advances once per explicit completion', async () => {
  // Generic chapters still support manual completion, A1.1 uses the guided endpoint.
  await seed('A1.3');
  const browser = authenticatedAgent(app);
  const act = (key, action) => browser.put(path + '/sessions/' + key).send({ action });
  const read = async () => (await browser.get(path).expect(200)).body;
  await act('A1.3.s6', 'start').expect(401);
  await read();
  await act('old', 'start').expect(404);
  await act('A1.3.s3', 'start').expect(409);
  await act('A1.3.s6', 'complete').expect(409);
  await act('A1.3.s6', 'start').expect(200);
  await browser.get(path + '/chapters/A1.2').expect(200);
  expect((await read()).chapters[0].sessions[0].started).toBe(true);
  await act('A1.3.s6', 'complete').expect(200);
  await act('A1.3.s6', 'complete').expect(200);
  expect((await read()).currentKey).toBe('A1.3.s3');
  expect((await authenticatedAgent(app).get(path)).body.currentKey).toBe('A1.3.s6');
  for (const key of ['A1.3.s3', 'A1.2.s1', 'A1.2.s2']) {
    await act(key, 'start').expect(200);
    await act(key, 'complete').expect(200);
  }
  expect((await read()).currentKey).toBeNull();
  expect(await CurriculumProgress.countDocuments()).toBe(4);
});

test('resumes exact units, prevents whole-session bypass, duplicate submissions and cross-profile writes', async () => {
  await seed('A1.3');
  const key = 'A1.3.s6';
  const units = ['checkpoint', 'speaking'].map((completionRule, i) => ({
    id: key + '.u' + (i + 1),
    title: 'Part ' + i,
    completionRule,
    estimatedMinutes: 15,
  }));
  await CurriculumChapter.updateOne(
    { _id: 'A1.3' },
    {
      $set: {
        'sessions.1.units': units,
        'sessions.1.reviewUnits': [2, 7].map((offsetDays) => ({
          id: key + '.review' + offsetDays,
          offsetDays,
          estimatedMinutes: 10,
        })),
      },
    },
  );
  const agent = authenticatedAgent(app);
  const url = path + '/sessions/' + key;
  const send = (index, answer) =>
    agent.put(url + '/unit').send({ unitId: units[index].id, confirmed: true, answer });
  await agent.get(path);
  await send(0, 'first').expect(409);
  await agent.put(url).send({ action: 'start' }).expect(200);
  await agent.put(url).send({ action: 'complete' }).expect(409);
  await send(1).expect(409);
  await send(0, '  ').expect(409);
  await Promise.all([send(0, 'first').expect(200), send(0, 'first').expect(200)]);
  await send(0, 'changed').expect(409);
  const plan = (await agent.get(path)).body;
  expect(plan.chapters[0].sessions[0]).toMatchObject({
    completedUnitIds: [units[0].id],
    currentUnit: { id: units[1].id },
  });
  const other = authenticatedAgent(app);
  await other.get(path);
  await other
    .put(url + '/unit')
    .send({ unitId: units[1].id, confirmed: true })
    .expect(409);
  await send(1).expect(200);
  await send(1).expect(200);
  expect((await agent.get(path)).body.currentKey).toBe('A1.3.s3');
  const history = (await agent.get(path + '/progress')).body;
  expect(history[0].attempts).toHaveLength(2);
  expect(history[0].attempts[0].answer).toBe('first');
  const review = () =>
    agent.put(path + '/reviews/2').send({ sessionKey: key, confirmed: true, help: false });
  await review().expect(409);
  await CurriculumProgress.updateOne(
    { sessionKey: key },
    { $set: { completedAt: new Date(Date.now() - 3 * 86400000) } },
  );
  await review().expect(200);
  await review().expect(200);
  expect((await agent.get(path)).body.reviews[0].result.confirmed).toBe(true);
  expect((await CurriculumProgress.findOne({ sessionKey: key })).reviews).toHaveLength(1);
});
test('time samples are profile scoped and overlapping tabs cannot double-count', async () => {
  const agent = authenticatedAgent(app);
  const url = '/learning/activity-time';
  const t = Math.floor(Date.now() / 1000) - 10;
  const send = (samples) => agent.put(url).send({ samples });
  await agent.get(path);
  await send([[t + 1000, 'music:x']]).expect(400);
  await send([
    [t, 'study:x'],
    [t + 1, 'study:x'],
  ]).expect(200);
  await Promise.all([
    send([
      [t + 1, 'music:y'],
      [t + 2, 'music:y'],
    ]).expect(200),
    send([[t, 'study:x']]).expect(200),
  ]);
  const days = Object.values((await agent.get(url)).body);
  expect(days.reduce((n, row) => n + (row.study ?? 0), 0)).toBe(2);
  expect(days.reduce((n, row) => n + (row.music ?? 0), 0)).toBe(1);
  expect((await authenticatedAgent(app).get(url)).body).toEqual({});
});
test('free positions survive reloads, reject delayed overwrites and keep reading and listening independent', async () => {
  const agent = authenticatedAgent(app);
  const url = '/learning/positions/listen:hello';
  const now = Date.now();
  await agent.get(url).expect(200);
  await agent.put(url).send({ position: 16, at: now }).expect(200);
  await agent
    .put(url)
    .send({ position: 93, at: now - 500 })
    .expect(200);
  expect((await agent.get(url)).body.position).toBe(16);
  expect((await agent.get(url.replace('listen', 'read'))).body).toBeNull();
  expect((await authenticatedAgent(app).get(url)).body).toBeNull();
  await agent
    .put(url)
    .send({ position: 0, at: now + 1 })
    .expect(200);
  expect((await agent.get(url)).body.position).toBe(0);
  await agent.put(url).send({ position: -1, at: now }).expect(400);
});

test('daily assignment is unique, frozen and reflects only confirmed progress', async () => {
  await seed('A1.3');
  const agent = authenticatedAgent(app);
  const {
    body: { day },
  } = await agent.get(path);
  const assign = (minutes) => agent.put(path + '/day').send({ minutes, day });
  await assign(0).expect(400);
  await agent
    .put(path + '/day')
    .send({ minutes: 30, day: '2000-01-01' })
    .expect(409);
  await assign(30).expect(422);
  const key = 'A1.3.s6';
  const units = [1, 2, 3].map((i) => ({
    id: key + '.u' + i,
    title: 'Part ' + i,
    estimatedMinutes: 10,
    completionRule: 'reading',
  }));
  await CurriculumChapter.updateOne({ _id: 'A1.3' }, { $set: { 'sessions.1.units': units } });
  await Promise.all([assign(15).expect(200), assign(15).expect(200)]);
  await assign(30).expect(409);
  const read = async () => (await agent.get(path)).body.dayPlan;
  expect(await read()).toMatchObject({
    minutes: 15,
    estimatedMinutes: 10,
    complete: false,
    items: [{ done: false, title: 'Part 1' }],
  });
  expect((await authenticatedAgent(app).get(path)).body.dayPlan).toBeNull();
  await CurriculumChapter.updateOne(
    { _id: 'A1.3' },
    { $set: { 'sessions.1.units.0.estimatedMinutes': 8 } },
  );
  const url = path + '/sessions/' + key;
  await agent.put(url).send({ action: 'start' }).expect(200);
  expect((await read()).complete).toBe(false);
  await agent
    .put(url + '/unit')
    .send({ unitId: units[0].id, confirmed: true })
    .expect(200);
  await assign(15).expect(200);
  await agent
    .put('/learning/activity-time')
    .send({ samples: [[Math.floor(Date.now() / 1000), 'music:x']] })
    .expect(200);
  const calendar = await agent.get(path + '/calendar').expect(200);
  expect(calendar.body).toMatchObject({
    current: 1,
    best: 1,
    total: 1,
    days: { [day]: { seconds: 1, complete: true, done: 1, required: 1 } },
  });
  expect((await agent.get(path + '/calendar')).body.current).toBe(1);
  expect((await authenticatedAgent(app).get(path + '/calendar')).body.total).toBe(0);
  expect(await read()).toMatchObject({
    estimatedMinutes: 10,
    complete: true,
    items: [{ done: true }],
  });
});

test('day edits serialize competing tabs, replay requests and keep earned completion', async () => {
  await seed('A1.3');
  const key = 'A1.3.s6';
  const units = [1, 2, 3].map((i) => ({
    id: key + '.u' + i,
    title: 'Part ' + i,
    estimatedMinutes: 10,
    completionRule: 'reading',
  }));
  await CurriculumChapter.updateOne({ _id: 'A1.3' }, { $set: { 'sessions.1.units': units } });
  const agent = authenticatedAgent(app);
  const {
    body: { day },
  } = await agent.get(path);
  const read = async () => (await agent.get(path)).body.dayPlan;
  const change = (version, minutes, requestId) =>
    agent.patch(path + '/day').send({ day, version, minutes, requestId });
  await agent
    .put(path + '/day')
    .send({ day, minutes: 30 })
    .expect(200);
  await change(1, 0, 'invalid1').expect(400);
  const url = path + '/sessions/' + key;
  await agent.put(url).send({ action: 'start' }).expect(200);
  await agent
    .put(url + '/unit')
    .send({ unitId: units[0].id, confirmed: true })
    .expect(200);
  const results = await Promise.all(['request1', 'request2'].map((id) => change(1, 10, id)));
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
  const winner = results[0].status === 200 ? 'request1' : 'request2';
  expect(await read()).toMatchObject({
    version: 2,
    complete: true,
    items: [{ done: true }, { done: false, optional: true }],
  });
  await change(1, 20, winner).expect(409);
  await Promise.all([change(2, 60, 'request3').expect(200), change(2, 60, 'request3').expect(200)]);
  await change(1, 10, winner).expect(200);
  expect(await read()).toMatchObject({
    version: 3,
    complete: true,
    minutes: 60,
    items: [{ done: true }, { optional: true }, { optional: true }],
  });
});
