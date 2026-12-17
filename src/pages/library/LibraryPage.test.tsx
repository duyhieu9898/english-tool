import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { expect, test } from 'vitest';
import { libraryBack, migrateLibraryUrl, practiceKey, tabKey } from '../../libraryRoutes';
import { navigationFor } from '../../navigation';
import LibraryPage from './LibraryPage';

const key = ['library', 'listen', 'a1', 'dictation'];
function renderListening(client: QueryClient) {
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[migrateLibraryUrl('/listening/a1')]}>
        <LibraryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
test('offers retry instead of an empty catalog on failure', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, retryOnMount: false } },
  });
  await expect(
    client.fetchQuery({
      queryKey: key,
      queryFn: async () => {
        throw Error('Offline');
      },
    }),
  ).rejects.toThrow('Offline');
  const html = renderListening(client);
  expect(html).toContain('role="alert"');
  expect(html).toContain('Try again');
  expect(html).not.toContain('No matching materials.');
});
test('distinguishes an empty catalog from a request error', () => {
  const client = new QueryClient();
  client.setQueryData(key, []);
  const html = renderListening(client);
  expect(html).toContain('No matching materials.');
  expect(html).not.toContain('role="alert"');
});
test('shows completed lessons by slug and opens the matching practice mode', () => {
  const client = new QueryClient();
  client.setQueryData(key, [
    {
      title: 'Hello',
      skill: 'listening',
      id: '1',
      slug: 'hello',
      url: '/library/dictation/a1/1',
      type: 0,
      minutes: 7,
    },
    {
      title: 'Next lesson',
      skill: 'listening',
      id: '2',
      slug: 'next-lesson',
      url: '/library/dictation/a1/2',
      type: 0,
      minutes: 8,
    },
  ]);
  client.setQueryData(['lessonProgress'], [{ id: 'hello', type: 'listening' }]);
  const html = renderListening(client);
  expect(html.match(/data-completed="true"/g)).toHaveLength(1);
  expect(html).toContain('>Completed</span>');
  expect(html).toContain('~7 min');
  expect(html).toContain('href="/library/dictation/a1/1"');
});
test.each([
  ['vocabulary', 'tab=vocab', 'vocab'],
  ['grammar', 'tab=grammar', 'grammar'],
  ['reading', 'tab=read&mode=quiz', 'quiz'],
  ['listening', 'tab=listen&mode=dictation', 'dictation'],
])('%s keeps level, ID, focus and activity identity', (skill, query, kind) => {
  expect(migrateLibraryUrl('/' + skill)).toBe('/library?' + query);
  expect(migrateLibraryUrl('/' + skill + '/b1')).toBe('/library?' + query + '&level=b1');
  const old = '/' + skill + '/b1/lesson-1';
  const url = migrateLibraryUrl(old);
  expect(url).toBe('/library/' + kind + '/b1/lesson-1');
  expect(navigationFor(url)).toEqual({ group: '/library', focus: true });
  expect(practiceKey(url)).toBe('practice:' + old);
  expect(migrateLibraryUrl(url)).toBe(url);
});
test('lesson and free playback routes stay separate', () => {
  expect(migrateLibraryUrl('/listening/podcasts')).toBe('/library?tab=listen');
  expect(migrateLibraryUrl('/listening/podcasts?episode=hello')).toBe('/library/listen/hello');
  expect(migrateLibraryUrl('/listening/podcasts?practice=today&episode=hello&task=42')).toBe(
    '/progress/trials/listening/42',
  );
  expect(migrateLibraryUrl('/listening/podcasts?practice=today&episode=hello')).toBe('/curriculum');
  expect(migrateLibraryUrl('https://lyrloop.com/?song=abc')).toBe('/library/music/abc');
});
test('return context takes precedence over the direct-link fallback', () => {
  const fallback = '/library?tab=read&level=a2';
  const librarySearch = 'tab=saved&q=film&short=1';
  expect(libraryBack({ librarySearch }, fallback)).toEqual({
    url: '/library?' + librarySearch,
    label: 'Back to Saved',
  });
  expect(libraryBack({ origin: 'today' }, fallback).url).toBe('/');
  expect(libraryBack(null, fallback).url).toBe(fallback);
  expect(tabKey('Bộ từ')).toBe('vocab');
  const old = new URL(
    migrateLibraryUrl('/reading/a2?topic=Home&q=key&short=1'),
    'https://example.org',
  );
  expect(Object.fromEntries(old.searchParams)).toEqual({
    tab: 'read',
    mode: 'quiz',
    level: 'a2',
    topic: 'Home',
    q: 'key',
    short: '1',
  });
});
