import { Lesson } from '../../models/ContentModels.js';
import { beforeAll, beforeEach, afterAll, afterEach, test, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { response } from '../utils/guidedResponse.js';
import { parse } from 'csv-parse/sync';
import app from '../../server.js';
import { CurriculumChapter } from '../../models/CurriculumChapter.js';
import { CurriculumProgress } from '../../models/LearningModels.js';
import { authenticatedAgent, clearTestDB, closeTestDB, connectTestDB } from '../utils/dbSetup.js';

const read = (file) =>
  readFileSync(new URL('../../../docs/refactor/' + file, import.meta.url), 'utf8');
const keys = [1, 2, 6, 7, 8, 3, 9, 4, 10, 5].map((n) => 'A1.1.s' + n);
const sessions = read('A1_1_LESSON_PLAN.md')
  .split('\n')
  .filter((s) => /^\| \d+ ·/.test(s))
  .map((line, i) => {
    const [, title, instructions, selfCheck] = line.split('|');
    return { key: keys[i], order: i + 1, title, instructions, selfCheck };
  });
const activities = parse(read('A1_PROGRAM.csv'))
  .filter((row) => row[0] === '1')
  .map(([, , type, code, title, , , source, orders]) => ({
    type,
    code,
    title,
    source,
    sessionOrders: orders.split(' ').map(Number),
  }));
const base = '/learning/curriculum';
const path = (i) => base + '/sessions/' + keys[i];
beforeAll(connectTestDB);
afterAll(closeTestDB);
afterEach(() => vi.restoreAllMocks());
beforeEach(async () => {
  await clearTestDB();
  await CurriculumChapter.create({
    _id: 'A1.1',
    curriculumVersion: '1.2',
    level: 'A1',
    order: 1,
    sessions,
    activities,
  });
});
async function start(browser, i) {
  await browser.get(base).expect(200);
  await browser.put(path(i)).send({ action: 'start' }).expect(200);
  return (await browser.get(path(i) + '/work').expect(200)).body;
}
test('guards source results, profile isolation, order, resuming and duplicate delivery', async () => {
  const browser = authenticatedAgent(app);
  const work = await start(browser, 0);
  const route = path(0) + '/work';
  const other = authenticatedAgent(app);
  await other.get(base);
  await other.get(route).expect(404);
  await browser.put(path(0)).send({ action: 'complete' }).expect(409);
  expect(work.steps.map((s) => s.id)).toEqual(['form', 'hello', 'introduce', 'finish']);
  await browser
    .put(route)
    .send(response(work.steps.at(-1)))
    .expect(409);
  const first = response(work.steps[0]);
  expect(first.values).not.toHaveProperty('phrases');
  await browser
    .put(route)
    .send({ ...first, values: { ...first.values, correct: '4', total: '2' } })
    .expect(400);
  await browser
    .put(route)
    .send({ ...first, values: { ...first.values, phrases: ['a', 'b', 'c'] } })
    .expect(400);
  await Promise.all([1, 2].map(() => browser.put(route).send(first).expect(200)));
  await browser
    .put(route)
    .send({ ...first, values: { ...first.values, note: 'different' } })
    .expect(409);
  await browser.put(route).send(response(work.steps[0])).expect(409);
  expect((await browser.get(route)).body.submissions).toHaveLength(1);
  expect((await browser.get(base)).body.chapters[0].sessions[0].stepIndex).toBe(1);
});
test('the first lesson stores graded feedback for both right and wrong answers', async () => {
  const browser = authenticatedAgent(app);
  const work = await start(browser, 0);
  const route = path(0) + '/work';
  const values = [
    { surname: 'Reed', email: 'nora@example.com', phone: '123' },
    { answer0: 'Where are you from?', answer1: 'B4' },
    { answer0: '  mia  ', answer1: 'Carter', answer2: 'My name is Mia.' },
  ];

  for (const [index, answers] of values.entries()) {
    const step = work.steps[index];
    await browser.put(route).send({ ...response(step), values: answers }).expect(200);
  }

  const { submissions } = (await browser.get(route).expect(200)).body;
  expect(submissions.map(({ score, total, source }) => [score, total, source])).toEqual([
    [2, 3, 'app'],
    [1, 2, 'app'],
    [2, 3, 'app'],
  ]);
  expect(submissions[1].details[1]).toMatchObject({
    correct: false,
    explanation: expect.stringContaining('C2'),
  });
  expect(submissions[2].details[2]).toMatchObject({
    correct: false,
    explanation: expect.stringContaining('My name is Mia Carter.'),
  });
});

test('an introduction can use different casing, spacing and final punctuation', async () => {
  const browser = authenticatedAgent(app);
  const { steps } = await start(browser, 0);
  const route = path(0) + '/work';
  for (const step of steps.slice(0, 2)) {
    await browser.put(route).send(response(step)).expect(200);
  }
  await browser.put(route).send({
    ...response(steps[2]),
    values: { answer0: ' mia ', answer1: 'CARTER', answer2: 'My name is  Mia Carter!' },
  }).expect(200);
  const { submissions } = (await browser.get(route).expect(200)).body;
  expect(submissions.at(-1)).toMatchObject({ score: 3, total: 3 });
});

function expectAssessmentContract(steps, submissions) {
  for (const step of steps) {
    expect(['app', 'reported', 'self']).toContain(step.assessment);
    const result = submissions.find(({ stepId }) => stepId === step.id);
    if (step.assessment === 'app') {
      expect(result.source).toBe('app');
      expect(result.total).toBeGreaterThan(0);
      expect(result.details).toHaveLength(result.total);
      for (const detail of result.details) {
        expect(detail.skill).toBeTruthy();
        expect(detail.reason).toBeTruthy();
      }
    } else {
      expect(result.source).not.toBe('app');
      if (result.source === 'self' && step.id !== 'finish') expect(result.guidance).toBeTruthy();
    }
  }
}

test('runs every lesson against the actual A1.1 plan, grades VOA, preserves first attempts and schedules reviews', async () => {
  const browser = authenticatedAgent(app);
  const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-18T18:30:00Z'));
  const sources = [0, 2, 2, 3, 4, 0, 2, 0, 2, 1];
  for (const [i, key] of keys.entries()) {
    const work = await start(browser, i);
    expect(
      work.steps.filter((s) => s.source),
      key,
    ).toHaveLength(sources[i]);
    const route = path(i) + '/work';
    for (const step of work.steps) {
      const entry = response(step);
      if (i === 0 && step.id === 'form') {
        expect(step.source).toBeUndefined();
        expect(step.readingCard.Surname).toBe('Reed');
        Object.assign(entry.values, {
          surname: 'Reed',
          email: 'nora.reed@example.com',
          phone: '123',
          phrases: ['surname'],
        });
      }
      if (i === 7 && step.id === 'digits') entry.values.answer0 = '07700 900 123';
      if (step.id === 'anna') {
        expect(JSON.stringify(work)).not.toContain('correctOptionId');
        Object.assign(entry.values, {
          hometown: 'Một thị trấn nhỏ',
          apartment: 'C2',
          roommate: 'Marsha',
        });
      }
      if (i === 0 && step.id === 'finish') {
        expect(step.fields.find((f) => f.id === 'minutes').required).toBeFalsy();
        delete entry.values.minutes;
      }
      if (step.id === 'listen')
        await browser
          .put(route)
          .send({ ...entry, values: { ...entry.values, plays: '3' } })
          .expect(400);
      await browser.put(route).send(entry).expect(200);
    }
    const result = (await browser.get(route)).body;
    expect(result.completed).toBe(true);
    expect(result.submissions).toHaveLength(work.steps.length);
    expectAssessmentContract(work.steps, result.submissions);
    if (i === 5) {
      expect(result.submissions[0]).toMatchObject({ score: 3, total: 3, source: 'app' });
      expect(result.reviews.map((r) => r.due)).toEqual(['2026-12-21', '2026-12-26']);
      await browser
        .put(route)
        .send({ ...response(work.steps[0]), retry: true })
        .expect(200);
      const entries = (await browser.get(route)).body.submissions;
      expect(entries[0].score).toBe(3);
      expect(entries.at(-1).score).toBeLessThan(3);
    }
    if (i === 0) expect(result.submissions[0]).toMatchObject({ score: 3, total: 3, source: 'app' });
    if (i === 7) expect(result.submissions[0]).toMatchObject({ score: 1, total: 1, source: 'app' });
    if (i === 9)
      expect(
        result.submissions.filter((s) => s.source === 'app').map((s) => s.stepId),
      ).toEqual(['read', 'listen']);
  }
  expect((await browser.get(base)).body.currentKey).toBeNull();
  const review = (offset) =>
    browser.put(base + '/reviews/' + offset).send({ remembered: 3, help: false, minutes: 8 });
  await review(2).expect(409);
  clock.mockReturnValue(Date.parse('2026-12-21T00:00:00Z'));
  await browser
    .put(base + '/reviews/2')
    .send({ remembered: 3, help: false, minutes: -1 })
    .expect(400);
  await review(2).expect(200);
  await review(2).expect(200);
  await browser
    .put(base + '/reviews/2')
    .send({ remembered: 1, help: true, minutes: 8 })
    .expect(409);
  await review(7).expect(409);
  clock.mockReturnValue(Date.parse('2026-12-26T00:00:00Z'));
  await review(7).expect(200);
  expect((await CurriculumProgress.findOne({ sessionKey: keys[5] })).reviews).toHaveLength(2);
  const history = (await browser.get(base + '/progress').expect(200)).body;
  expect(history.flatMap((s) => s.attempts).filter((a) => a.minutes)).toHaveLength(9);
  expect(history.flatMap((s) => s.reviews).map((r) => r.minutes)).toEqual([8, 8]);
  const other = authenticatedAgent(app);
  await other.get(base);
  expect((await other.get(base + '/progress')).body).toEqual([]);
  expect((await browser.get(base)).body.reviews[1].result.remembered).toBe(3);
}, 20000);

test.each([
  [4, 1],
  [5, 4],
  [7, 15],
  [14, 12],
])('guided A1.%i session %i preserves scope and attempts', async (n, order) => {
  await clearTestDB();
  const doc = read('A1_' + n + '_LESSON_PLAN.md');
  const [, title, instructions, selfCheck] = doc
    .split('\n')
    .find((l) => l.startsWith('| ' + order + ' ·'))
    .split('|');
  const assessmentSteps = doc
    .split('## Tự kiểm')[1]
    ?.split('\n')
    .filter((l) => /^[1-4]\. /.test(l));
  const key = 'A1.' + n + '.s' + order;
  await CurriculumChapter.create({
    _id: 'A1.' + n,
    level: 'A1',
    curriculumVersion: '1.2',
    order: n,
    sessions: [{ key, title, instructions, selfCheck, order, assessmentSteps }],
  });
  if (n === 4)
    await Lesson.create({
      id: 'a1-reading-9',
      slug: 'a1-reading-9',
      type: 'reading',
      level: 'a1',
      content:
        'Omitted. My house has three rooms. We have a soft sofa. Omitted. My bedroom is small. I sleep here every night. Omitted.',
      questions: [{ question: 'Omitted' }],
    });
  const browser = authenticatedAgent(app);
  const route = base + '/sessions/' + key;
  const plan = (await browser.get(base).expect(200)).body;
  expect(plan.chapters[0].sessions[0].steps.length).toBe(n >= 7 ? 6 : 4);
  await browser.put(route).send({ action: 'start' }).expect(200);
  await browser.put(route).send({ action: 'complete' }).expect(409);
  const work = route + '/work';
  const steps = (await browser.get(work).expect(200)).body.steps;
  if (n === 4) {
    expect(steps[1].paragraphs).toHaveLength(2);
    expect(JSON.stringify(steps)).not.toContain('Omitted');
    expect(steps[2].source.url).toContain('elllo.org');
  }
  if (n >= 7) {
    expect(steps[0].source.url).toContain(n === 7 ? 'ordering-food-cafe' : 'request-your-boss');
    expect(steps[2].source).toBeNull();
    expect(steps[2].paragraphs.length).toBeGreaterThan(0);
  }
  for (const step of steps) {
    const body = response(step);
    if (step.id === 'listen') body.values.plays = '2';
    await browser.put(work).send(body).expect(200);
    await browser.put(work).send(body).expect(200);
  }
  const result = (await browser.get(work)).body;
  expect(result.completed).toBe(true);
  expect(result.submissions).toHaveLength(steps.length);
  expectAssessmentContract(steps, result.submissions);
  if (n === 4) expect(result.submissions[1]).toMatchObject({ score: 1, total: 3 });
  if (n === 5) expect(result.submissions[0].score).toBeUndefined();
  await browser
    .put(work)
    .send({ ...response(steps[1]), retry: true })
    .expect(200);
  const [{ attempts }] = (await browser.get(base + '/progress')).body;
  expect(attempts.filter((a) => a.minutes)).toHaveLength(1);
  expect(attempts[1].title).toBe(steps[1].title);
  expect(attempts.flatMap(a => a.responses)).toContainEqual({ label: expect.any(String), value: expect.anything() });
  if (n >= 7) expect(attempts[1]).toMatchObject({ source: 'app', total: 3 });
});
test('preview audio stops at the fifth subtitle', () => {
  const wav = readFileSync(
    new URL('../../../public/listening/a1/red-key-preview.wav', import.meta.url),
  );
  const { cues } = JSON.parse(
    readFileSync(
      new URL(
        '../../../src/pages/listening/podcast/content/the-little-red-key.json',
        import.meta.url,
      ),
      'utf8',
    ),
  );
  expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
  expect(wav.readUInt32LE(40) / wav.readUInt32LE(28)).toBeCloseTo(cues[5].start, 4);
});

test('missing R18 never falls back to the full reading or manual completion', async () => {
  await clearTestDB();
  const key = 'A1.4.s1';
  await CurriculumChapter.create({
    _id: 'A1.4',
    level: 'A1',
    curriculumVersion: '1.2',
    sessions: [{ key, order: 1, instructions: '[ELLLO](https://www.elllo.org/)' }],
  });
  const browser = authenticatedAgent(app);
  await browser.get(base);
  const route = base + '/sessions/' + key;
  await browser.put(route).send({ action: 'start' }).expect(200);
  await browser.get(route + '/work').expect(404);
  await browser.put(route).send({ action: 'complete' }).expect(409);
  expect((await browser.get(base)).body.currentKey).toBe(key);
});

test('practice keeps optional aids separate from answers and rejects contradictory selections', async () => {
  const browser = authenticatedAgent(app);
  const { steps } = await start(browser, 0);
  const route = path(0) + '/work';
  const form = response(steps[0]);
  expect(form.values).not.toHaveProperty('help');
  await browser.put(route).send(form).expect(200);
  const heard = response(steps[1]);
  expect(heard.values).not.toHaveProperty('plays');
  for (const help of [['Không dùng', 'Xem chữ'], ['Khác', 'Khác'], ['Khác', 'invalid'], []]) {
    await browser
      .put(route)
      .send({ ...heard, values: { ...heard.values, help } })
      .expect(400);
  }
  heard.values.help = ['Nghe lại', 'Xem chữ'];
  await browser.put(route).send(heard).expect(200);
  expect((await browser.get(route)).body.submissions[1].values.help).toBe('Nghe lại · Xem chữ');
});
