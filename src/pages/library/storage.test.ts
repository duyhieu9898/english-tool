import { afterEach, beforeEach, it, vi, expect } from 'vitest';
import { dateKey, freeTime, load, paragraphs, phrases, savePhrase, store, tick } from './storage';
beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k),
    setItem: (k: string, v: string) => data.set(k, v),
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('splits listening and reading by Vietnam day and ignores seek jumps', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-16T16:59:59Z'));
  tick('listen', 0.5);
  tick('listen', 45);
  tick('read', 1);
  expect(freeTime('2026-12-16')).toEqual({ listen: 0.5, read: 1 });
  vi.advanceTimersByTime(1000);
  expect(dateKey()).toBe('2026-12-17');
  expect(freeTime(dateKey())).toEqual({ listen: 0, read: 0 });
});
it('updates saved phrases in place while retaining the latest context', () => {
  const phrase = { text: ' living room ', meaning: 'phòng khách', context: 'a', source: 'Home' };
  savePhrase(phrase);
  savePhrase({ ...phrase, text: 'Living room', context: 'b' });
  expect(phrases()).toEqual([{ ...phrase, text: 'Living room', context: 'b' }]);
});
it('keeps paragraph and guided attempt positions independent', () => {
  expect(paragraphs('a\r\n\r\nb\nc')).toEqual(['a', 'b', 'c']);
  store('read.1', 2);
  store('guidedAudio.1', 10);
  expect(load('read.1', 0)).toBe(2);
  expect(load('guidedAudio.2', 0)).toBe(0);
});
it('handles blocked storage', () => {
  vi.stubGlobal('localStorage', undefined);
  expect(store('read.1', 1)).toBe(false);
  expect(phrases()).toEqual([]);
});
