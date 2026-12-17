import { test, expect } from 'vitest';
import { resizeTasks, selectTasks } from '../services/dayPlan.js';

const unit = (id) => ({ id, estimatedMinutes: 10 });
const due = '2026-12-17';
function course(started) {
  return {
    currentKey: 'current',
    chapters: [
      {
        sessions: [
          {
            key: 'old',
            completed: true,
            reviewUnits: [2, 7].map((offsetDays) => ({ ...unit('r' + offsetDays), offsetDays })),
          },
          {
            key: 'current',
            started,
            completedUnitIds: ['a'],
            units: ['a', 'b', 'c', 'd'].map(unit),
            assessment: true,
          },
          { key: 'locked', units: [unit('hidden')] },
        ],
      },
      { sessions: [{ key: 'later', units: [unit('later')] }] },
    ],
    reviews: [7, 2].map((offset) => ({
      sessionKey: 'old',
      offset,
      due: offset === 2 ? '2026-12-12' : due,
    })),
  };
}
test('keeps ongoing work first, reserves review space and stops at assessment', () => {
  const ids = (started, target, day = due) =>
    selectTasks(course(started), target, day).map((i) => i.id);
  expect(ids(true, 30)).toEqual(['b', 'r2', 'c']);
  expect(ids(false, 30)).toEqual(['r2', 'b', 'c']);
  expect(ids(true, 15)).toEqual(['b']);
  expect(ids(false, 60)).toEqual(['r2', 'b', 'c', 'd']);
  expect(ids(false, 1440, '2026-12-11')).toEqual(['b', 'c', 'd']);
});
test('no spillover, no repeated review or empty credit after the last chapter', () => {
  const data = course(true);
  data.chapters[0].sessions.pop();
  data.reviews[1].result = { submittedAt: new Date() };
  expect(selectTasks(data, 1440, due).map((i) => i.id)).toEqual(['b', 'r7', 'c', 'd']);
  data.chapters.flatMap((c) => c.sessions).forEach((s) => (s.completed = true));
  expect(selectTasks(data, 30, due).map((i) => i.id)).toEqual(['r7']);
  expect(selectTasks(data, 30, '2026-12-16')).toEqual([]);
});

test('budget changes preserve active work and never reopen a closed day', () => {
  const units = [5, 10, 5, 10, 15, 15].map((estimatedMinutes, i) => ({
    id: String(i),
    estimatedMinutes,
  }));
  const data = {
    currentKey: 's',
    reviews: [],
    chapters: [{ sessions: [{ key: 's', started: true, units, completedUnitIds: ['0', '1'] }] }],
  };
  const plan = {
    day: due,
    minutes: 30,
    complete: false,
    items: units.slice(0, 4).map((u, i) => ({ ...u, done: i < 2 })),
  };
  const smaller = resizeTasks(plan, data, 20);
  expect(smaller).toMatchObject({ closed: false, items: plan.items.slice(0, 3) });
  const closed = resizeTasks({ ...plan, ...smaller, minutes: 20 }, data, 15);
  expect(closed.closed).toBe(true);
  expect(closed.items[2]).toMatchObject({ id: '2', optional: true });
  expect(resizeTasks(plan, data, 15)).toEqual(closed);
  const extended = resizeTasks({ ...plan, ...closed, minutes: 15, complete: true }, data, 60);
  expect(extended.closed).toBe(true);
  expect(extended.items.slice(2).every((i) => i.optional)).toBe(true);
  expect(extended.items.map((i) => i.id)).toEqual(units.map((i) => i.id));
  const larger = resizeTasks(plan, data, 60);
  expect(larger.items.map((i) => i.id)).toEqual(units.map((i) => i.id));
  expect(larger.items.some((i) => i.optional)).toBe(false);
});
