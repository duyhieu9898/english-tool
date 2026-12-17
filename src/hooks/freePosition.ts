import { useQuery } from '@tanstack/react-query';
import http from '@/services/http';
import { load, store } from '@/pages/library/storage';

type Entry = { position: number; at: number };
const path = (key: string) => '/learning/positions/' + encodeURIComponent(key);
const dirty = new Map<string, Entry>();
let timer: number | undefined;
export function saveFree(key: string, position: number) {
  if (!Number.isSafeInteger(position) || position < 0) return;
  const entry = { position, at: Date.now() };
  store('resume.' + key, entry);
  dirty.set(key, entry);
  if (!timer) timer = window.setTimeout(syncPositions, 5000);
}
export function syncPositions() {
  window.clearTimeout(timer);
  timer = undefined;
  for (const [key, entry] of dirty) {
    void http
      .put(path(key), entry)
      .then(() => {
        if (dirty.get(key) === entry) dirty.delete(key);
      })
      .catch(() => {
        /* Local restore still works. */
      });
  }
}
export function useFreePosition(key: string, enabled = true) {
  return useQuery({
    queryKey: ['free-position', key],
    enabled,
    gcTime: 0,
    staleTime: 0,
    retry: false,
    networkMode: 'always',
    queryFn: async () => {
      const remote = await http
        .get<Entry | null>(path(key), { timeout: 2500 })
        .then((r) => r.data)
        .catch(() => null);
      const local = load<Entry | null>('resume.' + key, null);
      if (local && local.at > (remote?.at ?? 0)) {
        dirty.set(key, local);
        syncPositions();
        return local.position;
      }
      return remote?.position ?? null;
    },
  });
}
