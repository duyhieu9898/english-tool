import type { VocabWord } from '@/types';
type Entry = VocabWord & { lessonId: string; lessonName: string; level: string };
export function findWords(words: Entry[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const byTerm = new Map<string, Entry>();
  for (const word of words) {
    const key = word.term.trim().toLowerCase();
    if (!key.includes(term) && !word.meaning?.toLowerCase().includes(term)) continue;
    const prev = byTerm.get(key);
    if (!prev)
      byTerm.set(key, { ...word, meaning: word.meaning || '', modifiers: word.modifiers || '' });
    else {
      if (word.meaning && !prev.meaning.split('; ').includes(word.meaning))
        prev.meaning = [prev.meaning, word.meaning].filter(Boolean).join('; ');
      if (word.modifiers && !prev.modifiers.split(', ').includes(word.modifiers))
        prev.modifiers = [prev.modifiers, word.modifiers].filter(Boolean).join(', ');
    }
  }
  const rank = (w: Entry) => {
    const t = w.term.toLowerCase();
    return t === term ? 0 : t.startsWith(term) ? 1 : t.includes(term) ? 2 : 3;
  };
  return [...byTerm.values()]
    .sort((a, b) => rank(a) - rank(b) || a.term.localeCompare(b.term))
    .slice(0, 50);
}
