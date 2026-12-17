import { afterEach, expect, test, vi } from 'vitest';

const { put, cleanup } = vi.hoisted(() => ({ put: vi.fn(), cleanup: [] as Array<() => void> }));
vi.mock('react', () => ({ useEffect: (effect: () => () => void) => cleanup.push(effect()) }));
vi.mock('./freePosition', () => ({ syncPositions: vi.fn() }));
vi.mock('@/services/http', () => ({ default: { put } }));
import { flushTime, useActivityClock } from './activityClock';

afterEach(() => {
  cleanup.splice(0).forEach((fn) => fn());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('one calendar refresh drains every offline batch, retaining only unacknowledged samples on failure', async () => {
  vi.useFakeTimers();
  const now = Math.floor(Date.now() / 1000);
  let saved = JSON.stringify(
    Array.from({ length: 245 }, (_, i) => [now - 245 + i, 'study:A1.1.s1.u1']),
  );
  vi.stubGlobal('sessionStorage', {
    getItem: () => saved,
    setItem: (_: string, s: string) => {
      saved = s;
    },
    removeItem: () => {
      saved = '[]';
    },
  });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
  put.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('offline')).mockResolvedValue({});
  useActivityClock('/');
  await Promise.all([flushTime(), flushTime()]);
  expect(put).toHaveBeenCalledTimes(2);
  expect(JSON.parse(saved)).toHaveLength(125);
  await flushTime();
  expect(put.mock.calls.map(([, body]) => body.samples.length)).toEqual([120, 120, 120, 5]);
  expect(put.mock.calls[1][1]).toEqual(put.mock.calls[2][1]);
  expect(JSON.parse(saved)).toEqual([]);
});
