import { afterEach, expect, test, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { findWords } from '../search/findWords';
import { generalWords, dueWords, roundKey, resumeRound } from './rounds';
import { dateKey, store } from '../library/storage';
import { navigationFor } from '@/navigation';
import { StudyBar } from '@/components/layout/StudyBar';
import WordReview from './WordReview';
import { PhraseRound } from './PhraseRound';
import type { WordProgress } from '@/types';

const apple = {
  term: 'apple',
  lessonId: '1',
  lessonName: 'Fruit',
  meaning: 'quả táo',
  modifiers: 'noun',
  level: 'a1',
  full_sentence: 'An apple.',
};
function storage() {
  const map = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => map.get(k),
    setItem: (k: string, v: string) => map.set(k, v),
  });
}
afterEach(() => vi.unstubAllGlobals());
test('dictionary favors exact matches, merges meanings and allows one-letter words', () => {
  const entries = [
    { ...apple, term: 'pineapple' },
    apple,
    { ...apple, meaning: 'táo', modifiers: 'noun' },
    { ...apple, term: 'I', meaning: 'tôi' },
  ];
  expect(findWords(entries, ' APPLE ')[0]).toMatchObject({
    term: 'apple',
    meaning: 'quả táo; táo',
    modifiers: 'noun',
  });
  expect(findWords(entries, 'tôi')[0].term).toBe('I');
  expect(findWords(entries, 'i')[0].term).toBe('I');
  expect(apple.meaning).toBe('quả táo');
  expect(findWords(entries, '  ')).toEqual([]);
});
test('general practice uses only completed vocabulary, excludes active terms and deduplicates', () => {
  const lesson = {
    id: '1',
    name: 'Fruit',
    slug: 'fruit',
    level: 'a1',
    words: [apple, apple, { ...apple, term: 'pear' }],
  };
  const done = { type: 'vocabulary' as const, id: 'fruit', completedAt: dateKey() };
  expect(generalWords([lesson], [], [])).toEqual([]);
  expect(generalWords([lesson], [done], [{ term: 'PEAR' } as WordProgress])).toEqual([
    { term: 'apple', lessonId: '1' },
  ]);
  expect(
    generalWords(
      [
        {
          ...lesson,
          words: Array.from({ length: 30 }, (_, i) => ({ ...apple, term: 'term' + i })),
        },
      ],
      [done],
      [],
    ),
  ).toHaveLength(20);
});
test('orders due terms and ignores future dates', () => {
  const words = ['2026-12-19', '2026-12-17', '2026-12-16'].map(
    (nextReview) => ({ nextReview }) as WordProgress,
  );
  expect(dueWords(words, '2026-12-17')).toEqual([words[2], words[1]]);
});
test('review routes use the shared study bar with return and rest actions', () => {
  for (const path of ['/review/words', '/review/phrases'])
    expect(navigationFor(path)).toEqual({ group: '/review', focus: true });
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <StudyBar back={{ url: '/library', label: 'Về Đọc' }} title="Bài đọc" rest />
    </MemoryRouter>,
  );
  expect(html).toContain('href="/library"');
  expect(html).toContain('Save and exit');
  expect(html).toContain('aria-haspopup="dialog"');
});
function renderRound() {
  const client = new QueryClient();
  const lesson = { id: '1', words: [apple] };
  client.setQueryData(['lessons'], [lesson]);
  client.setQueryData(['lessons', 'detail', '1'], lesson);
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/review/words']}>
        <WordReview />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
test('resumes a draft and then feedback without asking for the same answer again', () => {
  storage();
  const draft = {
    day: dateKey(),
    queue: [{ term: 'apple', lessonId: '1' }],
    results: [],
    feedback: false,
    answer: 'appl',
  };
  store(roundKey(false), draft);
  expect(resumeRound(true)).toBeNull();
  expect(renderRound()).toContain('value="appl"');
  store(roundKey(false), { ...draft, results: [false], feedback: true });
  const feedback = renderRound();
  expect(feedback).toContain('Needs review');
  expect(feedback).toContain('View results');
  expect(feedback).not.toContain('English word');
  store(roundKey(false), { ...draft, day: '2020-01-01' });
  expect(resumeRound(false)).toBeNull();
});
test('saving another phrase while looking up a word leaves the current queue intact', () => {
  storage();
  store(
    'phrases',
    ['new', 'one', 'two'].map((text) => ({ text, source: 'Book' })),
  );
  store('phraseRound', { queue: ['one', 'two'], results: [true] });
  const html = renderToStaticMarkup(
    <MemoryRouter
      initialEntries={[
        { pathname: '/review/phrases', state: { librarySearch: 'tab=saved&mode=phrases' } },
      ]}
    >
      <PhraseRound />
    </MemoryRouter>,
  );
  expect(html).toContain('>two</h2>');
  expect(html).toContain('Back to Saved');
});
