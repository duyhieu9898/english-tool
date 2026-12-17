export function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('lingome.' + key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
export function store(key: string, value: unknown) {
  try {
    localStorage.setItem('lingome.' + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export type Phrase = { text: string; meaning: string; source: string; context: string };
export function phrases() {
  const items = load<Phrase[]>('phrases', []);
  return Array.isArray(items) ? items.filter((p) => typeof p?.text === 'string') : [];
}
export function savePhrase(phrase: Phrase) {
  const text = phrase.text.trim();
  return (
    !!text &&
    store('phrases', [
      { ...phrase, text },
      ...phrases().filter((p) => p.text.toLowerCase() !== text.toLowerCase()),
    ])
  );
}
export function dateKey(d = new Date()) {
  return d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
}
export function freeTime(day: string) {
  return load('free.' + day, { listen: 0, read: 0 });
}
export function tick(kind: 'listen' | 'read', seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 5) return;
  const day = dateKey();
  const time = freeTime(day);
  time[kind] += seconds;
  store('free.' + day, time);
}
export function paragraphs(text: string) {
  return text
    .trim()
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
