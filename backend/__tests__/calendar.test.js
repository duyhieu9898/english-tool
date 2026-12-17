import { test, expect } from 'vitest';
import { summarizeCalendar } from '../services/studyCalendar.js';
const day = '2026-12-17';
const prior = '2026-12-16';
const at = (t) => new Date(day + 'T' + t + ':00+07:00');
const plan = (date) => ({
  day: date,
  createdAt: new Date(date + 'T08:00:00+07:00'),
  curriculumVersion: '1',
  items: [{ id: 'x', sessionKey: 's' }],
});
const activity = [
  {
    _id: { key: 'study:x', date: Date.parse(prior) / 86400000 },
    seconds: 1,
    last: +at('00:00') / 1000 - 10,
  },
];
const summary = (time, extra = [], samples = activity) =>
  summarizeCalendar(
    [{ ...plan('2026-12-15'), closed: true }, plan(prior), ...extra],
    time
      ? [
          {
            curriculumVersion: '1',
            sessionKey: 's',
            submissions: [{ stepId: 'x', submittedAt: at(time) }],
          },
        ]
      : [],
    samples,
    day,
    +at('00:45'),
  );
test('grace needs activity on the right unit and expires at 01:00', () => {
  expect(summary()).toMatchObject({ current: 1, pending: true });
  expect(summary('00:59')).toMatchObject({ current: 2, best: 2, pending: false });
  expect(summary('01:00').current).toBe(0);
  expect(summary('00:01', [], []).current).toBe(0);
  expect(
    summary(
      '00:01',
      [],
      [{ ...activity[0], _id: { ...activity[0]._id, key: 'music:x' }, seconds: 3600 }],
    ).current,
  ).toBe(0);
});
test('new assignment earns credit once, no minutes threshold, no empty day', () => {
  const result = summary('00:10', [{ ...plan(day), createdAt: at('00:02') }]);
  expect(result.days[day]).toMatchObject({ seconds: 0, complete: true });
  expect(result.days[prior].complete).toBe(false);
  expect(result.current).toBe(1);
  expect(summary('00:10', [{ ...plan(day), items: [] }]).days[day].complete).toBe(false);
});
test('only the guided finish and correct review count, optional tasks do not affect streak', () => {
  const p = {
    ...plan(prior),
    items: [
      { sessionKey: 's', id: 'a', stepId: 'write', completionRule: 'finish' },
      { sessionKey: 's', id: 'b', offsetDays: 7 },
      { id: 'c', optional: true },
    ],
  };
  const submittedAt = new Date(prior + 'T10:00:00+07:00');
  const r = {
    curriculumVersion: '1',
    sessionKey: 's',
    submissions: [{ stepId: 'write', submittedAt }],
    reviews: [{ offset: 2, submittedAt }],
  };
  const read = () => summarizeCalendar([p], [r], [], day, +at('18:00'));
  expect(read().days[prior].done).toBe(0);
  r.submissions.push({ stepId: 'finish', submittedAt });
  expect(read().days[prior].done).toBe(1);
  r.reviews.push({ offset: 7, submittedAt });
  expect(read()).toMatchObject({ current: 1, total: 1, best: 1 });
});
