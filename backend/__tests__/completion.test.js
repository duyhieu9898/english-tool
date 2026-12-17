import { expect, test } from 'vitest';
import {
  creditDay,
  dayComplete,
  guidedCompletions,
  isComplete,
  materialRule,
} from '../services/completion.js';
const unit = { id: 'a', completionRule: 'listening' };
const evidence = { unitId: 'a', score: 0, actualMinutes: 0 };
test('elapsed time, auto-play and seeking cannot complete an activity', () => {
  expect(isComplete(unit, { ...evidence, actualMinutes: 60, ended: true })).toBe(false);
  expect(isComplete(unit, { ...evidence, confirmed: true })).toBe(true);
  expect(isComplete(unit, { ...evidence, confirmed: true, unitId: 'b' })).toBe(false);
  for (const type of ['song', 'podcast', 'reading']) {
    expect(
      isComplete({ ...unit, completionRule: materialRule(type) }, { ...evidence, confirmed: true }),
    ).toBe(false);
  }
});
test('assessment needs first attempt, even if the source was familiar', () => {
  const check = { ...unit, completionRule: 'checkpoint' };
  const result = { ...evidence, familiar: true, confirmed: true };
  expect(isComplete(check, result)).toBe(false);
  expect(isComplete(check, { ...result, firstAttemptRecorded: true })).toBe(true);
});
test('guided completion counts the ordered prefix once and includes finish in the last unit', () => {
  const units = [
    { id: '1', stepId: 'read', completionRule: 'guided' },
    { id: '2', stepId: 'write', completionRule: 'finish' },
  ];
  const run = (...ids) =>
    guidedCompletions(
      units,
      ids.map((stepId) => ({ stepId, score: 0 })),
    );
  expect(run('write', 'finish')).toEqual([]);
  expect(run('read', 'read', 'write')).toEqual(['1']);
  expect(run('read', 'write', 'finish', 'read')).toEqual(['1', '2']);
});
test('all assigned items must be attempted, any score is acceptable', () => {
  const task = { ...unit, itemIds: ['a', 'b'], completionRule: materialRule('grammar') };
  const result = { ...evidence, attemptedIds: new Set(['a', 'b']) };
  expect(isComplete(task, result)).toBe(false);
  expect(isComplete(task, { ...result, contentReviewed: true })).toBe(true);
  expect(isComplete({ ...task, itemIds: [] }, { ...result, contentReviewed: true })).toBe(false);
  expect(
    isComplete(
      { ...task, completionRule: 'items' },
      { ...result, attemptedIds: new Set(['a', 'a']) },
    ),
  ).toBe(false);
});
test('review credit belongs to one offset, including zero recalled', () => {
  const task = { ...unit, completionRule: 'review', offsetDays: 2 };
  const result = { ...evidence, review: { offset: 2, remembered: 0, submittedAt: new Date() } };
  expect(isComplete(task, result)).toBe(true);
  expect(isComplete({ ...task, offsetDays: 7 }, result)).toBe(false);
});
test('empty plans and partial days never close, additional tasks cannot revoke a closed day', () => {
  const completedIds = new Set(['a']);
  expect(dayComplete({ completedIds, requiredIds: [] })).toBe(false);
  expect(dayComplete({ completedIds, requiredIds: ['a'] })).toBe(true);
  expect(dayComplete({ completedIds, requiredIds: ['a', 'b'] })).toBe(false);
  expect(dayComplete({ completedIds, requiredIds: ['a', 'b'], closed: true })).toBe(true);
});
test('single day attribution with one hour of grace in Vietnam, including year rollover', () => {
  const start = new Date('2026-12-31T16:50:00Z');
  expect(creditDay(start, new Date('2026-12-31T17:59:59Z'))).toBe('2026-12-31');
  expect(creditDay(start, new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  expect(creditDay(new Date('2026-12-31T17:00:00Z'), new Date('2026-12-31T17:01:00Z'))).toBe(
    '2027-01-01',
  );
  expect(() => creditDay(start, new Date(0))).toThrow();
});
