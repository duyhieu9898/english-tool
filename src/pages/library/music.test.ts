import { expect, test } from 'vitest';
import { cueAt } from './music';
const cues = [
  [1, 3],
  [3, 5],
  [4, 6],
  [7, 8],
].map(([start, end]) => ({ start, end, en: '', vi: '', lineIpa: '', explanation: '' }));
test('uses the next line exactly at the boundary and the latest line during overlaps', () => {
  expect(cueAt(cues, 1)).toBe(0);
  expect(cueAt(cues, 3)).toBe(1);
  expect(cueAt(cues, 4.5)).toBe(2);
  expect(cueAt(cues, 2)).toBe(0);
});
test('clears the highlighted line during instrumental gaps and after the last line', () => {
  for (const time of [0, 6, 6.9, 8, 90]) expect(cueAt(cues, time)).toBe(-1);
});
