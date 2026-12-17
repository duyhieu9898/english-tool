import { expect, test } from 'vitest';
import { execFileSync } from 'node:child_process';
import { lessonTimes, mediaMinutes } from '../services/freeTimes.js';
import { addStudyUnits } from '../services/studyUnits.js';

test('the published 169 sessions match the fixed budget, guided steps and checkpoint splits', () => {
  const result = execFileSync(process.execPath, ['backend/scripts/syncChapters.mjs'], {
    encoding: 'utf8',
  });
  expect(result).toContain('units: 454, reviews: 54');
});
test('reject duplicate positions, missing units, invalid lengths, total drift and orphan rows', () => {
  const row = ['A1.2.s1', '1', 'reading', '10', 'Read', ''];
  const chapters = () => [
    {
      _id: 'A1.2',
      estimatedMinutes: 10,
      activities: [{ type: 'Ôn', sessionOrders: [] }],
      sessions: [{ key: row[0], estimatedMinutes: 10 }],
    },
  ];
  for (const rows of [
    [row, row],
    [],
    [row.with(3, '0')],
    [row.with(3, '9')],
    [row, row.with(0, 'other')],
  ]) {
    expect(() => addStudyUnits(chapters(), rows)).toThrow();
  }
});
test('fixed estimates use the material only and separate optional questions', () => {
  const reading = { type: 'reading', content: 'word '.repeat(81), questions: [{}, {}] };
  expect(lessonTimes(reading)).toEqual({ estimatedMinutes: 2, practiceMinutes: 4 });
  expect(lessonTimes({ ...reading, actualMinutes: 67 })).toEqual(lessonTimes(reading));
  expect(lessonTimes({ type: 'grammar', practice: [{}, {}, {}] }).estimatedMinutes).toBe(7);
  expect(lessonTimes({ type: 'vocabulary', words: [{}, {}] }).estimatedMinutes).toBe(2);
  expect(lessonTimes({ type: 'listening', questions: [{}, {}] }).estimatedMinutes).toBe(4);
  expect(mediaMinutes([{ end: 60.1 }, { end: 59 }])).toBe(2);
  expect(mediaMinutes([{ end: 60 }])).toBe(1);
  expect(() => mediaMinutes([])).toThrow();
});
