import { practiceKey } from '../libraryRoutes';
import { syncPositions } from './freePosition';
import { useEffect } from 'react';
import http from '@/services/http';

let playback: { at: number; key: string } | undefined;
export function playing(key: string) {
  playback = { at: Date.now(), key };
}
const pending = new Map<number, string>();
const sampleKey = 'lingome.clock.pending';
function checkpoint() {
  try {
    if (pending.size) sessionStorage.setItem(sampleKey, JSON.stringify([...pending]));
    else sessionStorage.removeItem(sampleKey);
  } catch {
    /* Continue in memory. */
  }
}
function restore() {
  try {
    const now = Math.floor(Date.now() / 1000);
    for (const [at, key] of JSON.parse(sessionStorage.getItem(sampleKey) ?? '[]')) {
      if (Number.isSafeInteger(at) && now - at < 86000 && at <= now && typeof key === 'string')
        pending.set(at, key);
    }
  } catch {
    /* Ignore damaged local data. */
  }
}
let sending: Promise<void> | undefined;
export async function flushTime(): Promise<void> {
  if (sending) return sending;
  if (!pending.size) return;
  // Drain the current backlog before the calendar reads totals. New ticks wait
  // for the next flush so a slow connection cannot keep this request open forever.
  const backlog = [...pending];
  sending = (async () => {
    for (let i = 0; i < backlog.length; i += 120) {
      const samples = backlog.slice(i, i + 120);
      await http.put('/learning/activity-time', { samples });
      for (const [second] of samples) pending.delete(second);
      checkpoint();
    }
  })()
    .catch(() => {
      /* Retry on the next interval. */
    })
    .finally(() => {
      sending = undefined;
    });
  return sending;
}

// Install only in the app shell, so story previews cannot create study records.
export function useActivityClock(path: string) {
  useEffect(() => {
    if (!pending.size) restore();
    let last = Date.now();
    const events = ['keydown', 'pointerdown', 'scroll', 'input'];
    const touch = () => {
      last = Date.now();
    };
    const save = () => {
      checkpoint();
      syncPositions();
      void flushTime();
    };
    const leave = () => {
      checkpoint();
      if (!pending.size) return;
      void fetch((http.defaults.baseURL ?? '/api') + '/learning/activity-time', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ samples: [...pending].slice(0, 120) }),
      }).catch(() => {});
    };
    const legacy = practiceKey(path);
    const timer = setInterval(() => {
      if (path === '/progress' || path.startsWith('/progress/')) return;
      const now = Date.now();
      const second = Math.floor(now / 1000);
      const activity =
        document.querySelector<HTMLElement>('[data-study-clock]')?.dataset.studyClock ?? legacy;
      const audio = document.querySelector<HTMLAudioElement>('audio:not([muted])');
      const audible = audio && !audio.paused && !audio.seeking && audio.readyState >= 3;
      const key =
        playback && now - playback.at < 1100
          ? playback.key
          : (!document.hidden && document.hasFocus() && now - last < 90000) || audible
            ? activity
            : undefined;
      if (key) pending.set(second, key);
      for (const time of pending.keys()) {
        if (second - time < 86000) break;
        pending.delete(time);
      }
      if (pending.size >= 15 && second % 5 === 0 && navigator.onLine) save();
    }, 1000);
    events.forEach((e) => document.addEventListener(e, touch, true));
    window.addEventListener('online', save);
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', save);
    return () => {
      clearInterval(timer);
      playback = undefined;
      save();
      events.forEach((e) => document.removeEventListener(e, touch, true));
      window.removeEventListener('online', save);
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', save);
    };
  }, [path]);
}
