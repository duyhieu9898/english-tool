import episodes from './catalog.json';

const library = episodes.filter((episode) => episode.topic);
const key = 'lingome.freeListening';
type Position = { id: string; seconds: number };

// Most recently played first. Never restore an assigned practice or an unknown file.
function positions(): Position[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (Array.isArray(stored))
      return stored.filter(
        (item) =>
          library.some((e) => e.id === item?.id) &&
          Number.isSafeInteger(item.seconds) &&
          item.seconds > 0,
      );
  } catch {
    /* Browser storage is optional. */
  }
  return [];
}

export function readPosition(id?: string) {
  const saved = positions().find((item) => !id || item.id === id);
  const episode = library.find((e) => e.id === saved?.id);
  if (saved && episode) return { episode, seconds: saved.seconds };
}

export function savePosition(id: string, audio: Pick<HTMLAudioElement, 'currentTime' | 'ended'>) {
  if (!library.some((e) => e.id === id) || !Number.isFinite(audio.currentTime)) return;
  const seconds = Math.floor(audio.currentTime);
  const others = positions().filter((item) => item.id !== id);
  if (!audio.ended && seconds > 0) others.unshift({ id, seconds });
  try {
    if (others.length) localStorage.setItem(key, JSON.stringify(others));
    else localStorage.removeItem(key);
  } catch {
    /* Keep playback available when storage is disabled. */
  }
}
