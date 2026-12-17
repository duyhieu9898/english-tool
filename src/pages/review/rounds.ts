import type { Lesson, LessonProgress, WordProgress } from '@/types';
import { shuffleArray } from '@/utils/array';
import { load, dateKey } from '../library/storage';

export type WordItem = Pick<WordProgress, 'term' | 'lessonId'>;
export type Round = {
  day: string;
  queue: WordItem[];
  results: boolean[];
  answer: string;
  feedback: boolean;
};
export const roundKey = (general: boolean) => (general ? 'round.general' : 'round.due');
export function resumeRound(general: boolean) {
  const saved = load<Round | null>(roundKey(general), null);
  if (
    saved?.day !== dateKey() ||
    !Array.isArray(saved.queue) ||
    !saved.queue.length ||
    !Array.isArray(saved.results) ||
    !saved.queue.every((w) => w && typeof w.term === 'string' && w.lessonId != null) ||
    !saved.results.every((r) => typeof r === 'boolean') ||
    typeof saved.answer !== 'string' ||
    typeof saved.feedback !== 'boolean' ||
    (saved.feedback && !saved.results.length) ||
    saved.results.length > saved.queue.length
  )
    return null;
  return saved;
}
export function dueWords(words: WordProgress[], today: string) {
  return words
    .filter((w) => w.nextReview <= today)
    .sort((a, b) => a.nextReview.localeCompare(b.nextReview) || a.level - b.level);
}
export function generalWords(lessons: Lesson[], progress: LessonProgress[], words: WordProgress[]) {
  const done = new Set(progress.filter((p) => p.type === 'vocabulary').map((p) => String(p.id)));
  const seen = new Set(words.map((w) => w.term.trim().toLowerCase()));
  const pool: WordItem[] = [];
  for (const lesson of lessons) {
    if (!done.has(String(lesson.id)) && !done.has(lesson.slug)) continue;
    for (const { term } of lesson.words ?? []) {
      const key = term.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      pool.push({ term, lessonId: String(lesson.id) });
    }
  }
  return shuffleArray(pool).slice(0, 20);
}
