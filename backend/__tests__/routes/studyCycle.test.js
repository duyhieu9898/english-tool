import { beforeAll, afterAll, beforeEach, afterEach, vi, test, expect } from 'vitest';
import app from '../../server.js';
import { chapters } from '../../scripts/publishedChapters.mjs';
import { CurriculumChapter } from '../../models/CurriculumChapter.js';
import { Lesson } from '../../models/ContentModels.js';
import { authenticatedAgent, connectTestDB, closeTestDB, clearTestDB } from '../utils/dbSetup.js';
import { response } from '../utils/guidedResponse.js';

const base = '/learning/curriculum';
const clock = (day, hour = '08:00:00') => vi.setSystemTime(new Date(day + 'T' + hour + '+07:00'));
const get = async (agent, path = '') => (await agent.get(base + path).expect(200)).body;
const assign = (agent, day, minutes) => agent.put(base + '/day').send({ day, minutes });
const edit = (agent, day, minutes, version, requestId) =>
  agent.patch(base + '/day').send({ day, minutes, version, requestId });
const route = (key) => base + '/sessions/' + key;
const start = (agent, key) => agent.put(route(key)).send({ action: 'start' }).expect(200);
const submit = (agent, key, entry) => agent.put(route(key) + '/work').send(entry);
const calendar = (agent) => get(agent, '/calendar');
beforeAll(connectTestDB);
afterAll(closeTestDB);
beforeEach(async () => {
  await clearTestDB();
  vi.useFakeTimers({ toFake: ['Date'] });
  clock('2026-12-17');
});
afterEach(() => vi.useRealTimers());

test('published A1 through the HTTP API: every activity, review, assessment and daily close', async () => {
  await CurriculumChapter.insertMany(chapters);
  await Lesson.create({
    id: 'a1-reading-9',
    slug: 'a1-reading-9',
    type: 'reading',
    level: 'a1',
    content:
      'My house has three rooms. We have a soft sofa. My bedroom is small. I sleep here every night.',
  });
  const agent = authenticatedAgent(app);
  const seen = new Set(),
    started = new Set(),
    guided = new Map();
  let count = 0,
    steps = 0,
    reviews = 0;
  const epoch = Date.now();
  for (let n = 0; n < 180 && seen.size < 508; n++) {
    vi.setSystemTime(epoch + n * 86400000);
    const { day, currentKey, reviews: due, dayPlan } = await get(agent);
    expect(dayPlan).toBeNull();
    if (!currentKey && !due.some((r) => r.available && !r.result)) continue;
    await assign(agent, day, 60).expect(200);
    const { dayPlan: plan, chapters: summary } = await get(agent);
    const core = plan.items.filter((i) => !i.offsetDays);
    if (core.length) {
      const active = summary.flatMap((c) => c.sessions).find((s) => s.key === currentKey);
      expect(active.nextUnitId).toBe(core[0].id);
    }
    expect(new Set(core.map((i) => i.sessionKey.split('.s')[0])).size).toBeLessThanOrEqual(1);
    for (const item of plan.items) {
      const { sessionKey: key, id } = item;
      expect(seen.has(id), id).toBe(false);
      seen.add(id);
      if (item.offsetDays) {
        const url = base + '/reviews/' + item.offsetDays;
        const body = { sessionKey: key, confirmed: true, help: false, remembered: 3 };
        await agent.put(url).send(body).expect(200);
        await agent.put(url).send(body).expect(200);
        reviews++;
        continue;
      }
      if (!started.has(key)) {
        await start(agent, key);
        started.add(key);
        if (item.stepId)
          guided.set(key, (await agent.get(route(key) + '/work').expect(200)).body.steps);
      }
      if (item.stepId) {
        const work = guided.get(key).filter((s) => s.unitId === id);
        expect(work.length, id).toBe(item.completionRule === 'finish' ? 2 : 1);
        for (const step of work) {
          const entry = response(step);
          await submit(agent, key, entry).expect(200);
          await submit(agent, key, entry).expect(200);
          steps++;
        }
      } else {
        const body = {
          unitId: id,
          confirmed: true,
          ...(item.completionRule === 'checkpoint' ? { answer: 'Test answer' } : {}),
        };
        await agent
          .put(route(key) + '/unit')
          .send(body)
          .expect(200);
      }
    }
    const saved = (await get(agent)).dayPlan;
    expect(saved.complete, day).toBe(true);
    expect(saved.items.map((i) => i.id)).toEqual(plan.items.map((i) => i.id));
    const stats = await calendar(agent);
    expect(stats.days[day]).toMatchObject({ complete: true, done: plan.items.length, seconds: 0 });
    expect(stats.total).toBe(++count);
  }
  expect([started.size, guided.size, steps, seen.size, reviews]).toEqual([169, 14, 60, 508, 54]);
  const final = await get(agent);
  const before = await calendar(agent);
  const history = await get(agent, '/progress');
  expect(history).toHaveLength(169);
  expect(history.flatMap(row => row.reviews)).toHaveLength(54);
  expect(history.flatMap(row => row.attempts).some(a => a.answer === 'Test answer')).toBe(true);
  expect(await get(agent, '/progress')).toEqual(history);
  expect(await calendar(agent)).toEqual(before);
  expect(await get(agent)).toEqual(final);
  expect(final.currentKey).toBeNull();
  expect(final.reviews.every((r) => r.result)).toBe(true);
  vi.setSystemTime(Date.now() + 86400000);
  await assign(agent, (await get(agent)).day, 60).expect(422);
}, 120000);

const first = '2026-12-17',
  next = '2026-12-18',
  key = 'A1.1.s1';
const work = async (agent) => (await agent.get(route(key) + '/work').expect(200)).body;
const sendTime = (agent, samples) => agent.put('/learning/activity-time').send({ samples });
async function begin(minutes) {
  await CurriculumChapter.create(chapters[0]);
  const agent = authenticatedAgent(app);
  await get(agent);
  await assign(agent, first, minutes).expect(200);
  await start(agent, key);
  return agent;
}

test('direct links stay on the last unit through the guided finish step', async () => {
  const agent = await begin(30);
  const steps = (await work(agent)).steps;
  for (const step of steps) {
    const session = (await get(agent)).chapters[0].sessions[0];
    expect(session.nextUnitId).toBe(step.unitId);
    await submit(agent, key, response(step)).expect(200);
  }
  const finished = (await get(agent)).chapters[0].sessions[0];
  expect(finished.completed).toBe(true);
  expect(finished.nextUnitId).toBeUndefined();
});

test.each([
  ['00:59:59', false, 1, 0],
  ['01:00:00', false, 0, 0],
  ['00:59:59', true, 0, 1],
  ['01:00:00', true, 0, 1],
])(
  'midnight %s reassigned=%s: delayed offline clock and duplicate work only credit one day',
  async (time, reassign, priorCredit, newCredit) => {
    clock(first, '23:59:30');
    const a = await begin(10);
    const step = (await work(a)).steps[0];
    const submission = response(step);
    const sample = [Math.floor(Date.now() / 1000), 'study:' + step.unitId];
    clock(next, '00:01:00');
    await edit(a, first, 15, 1, 'stale-day').expect(409);
    await assign(a, first, 10).expect(409);
    if (reassign) await assign(a, next, 10).expect(200);
    const music = [Math.floor(Date.now() / 1000), 'music:free'];
    await sendTime(a, [music]).expect(200);
    expect((await calendar(a)).total).toBe(0);
    clock(next, time);
    await submit(a, key, submission).expect(200);
    await submit(a, key, submission).expect(200);
    await Promise.all([
      sendTime(a, [sample, music]).expect(200),
      sendTime(a, [sample, music]).expect(200),
    ]);
    const stats = await calendar(a);
    expect(stats.total).toBe(priorCredit + newCredit);
    expect(stats.days[first]).toMatchObject({
      seconds: 1,
      done: priorCredit,
      complete: !!priorCredit,
    });
    expect(stats.days[next].seconds).toBe(1);
    expect(stats.days[next].done ?? 0).toBe(newCredit);
    expect((await work(a)).submissions).toHaveLength(1);
    expect((await calendar(a)).current).toBe(stats.current);
  },
);

test('two editors, lost responses, repeated resizing, optional finish and replay preserve the streak', async () => {
  const a = await begin(30);
  const steps = (await work(a)).steps;
  for (const step of steps.slice(0, 2)) await submit(a, key, response(step)).expect(200);
  const race = await Promise.all([
    edit(a, first, 45, 1, 'tab1-edit'),
    edit(a, first, 60, 1, 'tab2-edit'),
  ]);
  expect(race.map((r) => r.status).sort()).toEqual([200, 409]);
  const win = race[0].status === 200 ? [45, 'tab1-edit'] : [60, 'tab2-edit'];
  await edit(a, first, 25, 2, 'decrease').expect(200);
  expect((await get(a)).dayPlan.items).toHaveLength(3);
  await edit(a, first, 20, 3, 'close-day').expect(200);
  expect((await calendar(a)).current).toBe(1);
  await edit(a, first, 60, 4, 'optional').expect(200);
  await edit(a, first, win[0], 1, win[1]).expect(200);
  await edit(a, first, 15, 5, 'smaller-again').expect(200);
  const plan = (await get(a)).dayPlan;
  expect(plan).toMatchObject({
    minutes: 15,
    version: 6,
    complete: true,
    items: [{ done: true }, { done: true }, { optional: true }],
  });
  for (const step of steps.slice(2)) await submit(a, key, response(step)).expect(200);
  expect((await calendar(a)).days[first]).toMatchObject({ done: 2, required: 2, complete: true });
  clock(next);
  await submit(a, key, { ...response(steps[0]), retry: true }).expect(200);
  expect(await calendar(a)).toMatchObject({ current: 1, total: 1, best: 1 });
  await assign(a, next, 15).expect(200);
  const session = 'A1.1.s2';
  await start(a, session);
  const second = (await a.get(route(session) + '/work')).body;
  await submit(a, session, response(second.steps[0])).expect(200);
  expect(await calendar(a)).toMatchObject({ current: 2, total: 2, best: 2 });
  clock('2026-12-20');
  expect(await calendar(a)).toMatchObject({ current: 0, total: 2, best: 2 });
});

test('missing reading blocks the assigned activity without advancing or fabricating credit', async () => {
  await CurriculumChapter.create(chapters[3]);
  const a = authenticatedAgent(app);
  await get(a);
  await assign(a, first, 30).expect(200);
  await start(a, 'A1.4.s1');
  const url = route('A1.4.s1');
  await a.get(url + '/work').expect(404);
  await a.put(url).send({ action: 'complete' }).expect(409);
  await a
    .put(url + '/unit')
    .send({ unitId: 'A1.4.s1.u1', confirmed: true })
    .expect(409);
  expect((await get(a)).dayPlan.complete).toBe(false);
  expect((await calendar(a)).total).toBe(0);
});
