import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readPosition, savePosition } from './freeListening';

describe('free listening on the dashboard', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key),
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  it('remembers each story, offers the latest, and removes completed audio', () => {
    const first = 'the-little-red-key',
      second = 'the-first-flight';
    savePosition(first, { currentTime: 8.6, ended: false });
    savePosition(second, { currentTime: 11.5, ended: false });
    expect(readPosition()?.episode.id).toBe(second);
    expect(readPosition(first)?.seconds).toBe(8);
    savePosition(second, { currentTime: 20, ended: true });
    expect(readPosition()?.episode.id).toBe(first);
    savePosition(first, { currentTime: 0, ended: false });
    expect(readPosition()).toBeUndefined();
  });
  it('ignores assigned material and invalid time', () => {
    savePosition('voa-hello-im-anna', { currentTime: 8, ended: false });
    savePosition('the-first-flight', { currentTime: NaN, ended: false });
    expect(readPosition()).toBeUndefined();
  });
  it('works without browser storage', () => {
    vi.stubGlobal('localStorage', undefined);
    savePosition('the-first-flight', { currentTime: 9, ended: false });
    expect(readPosition()).toBeUndefined();
  });
});
