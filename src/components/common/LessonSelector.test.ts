import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, test } from 'vitest';
import { queryKeys } from '../../hooks/queryKeys';
import { LessonSelector } from './LessonSelector';

function renderListening(client: QueryClient) {
  return renderToStaticMarkup(createElement(QueryClientProvider, { client },
    createElement(MemoryRouter, { initialEntries: ['/listening/a1'] },
      createElement(Routes, null, createElement(Route, {
        path: '/listening/:level',
        element: createElement(LessonSelector, { moduleType: 'listening' }),
      })),
    ),
  ));
}

test('offers a retry when the lesson request fails instead of showing zero lessons', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
  await expect(client.fetchQuery({
    queryKey: queryKeys.listening.byLevel('a1'),
    queryFn: async () => { throw new Error('Lessons API unavailable'); },
  })).rejects.toThrow('Lessons API unavailable');

  const html = renderListening(client);
  expect(html).toContain('role="alert"');
  expect(html).toContain('Try again');
  expect(html).not.toContain('0 Stages Available');
});

test('shows zero lessons when the API returns an empty catalog', () => {
  const client = new QueryClient();
  client.setQueryData(queryKeys.listening.byLevel('a1'), []);

  const html = renderListening(client);
  expect(html).toContain('0 Stages Available');
  expect(html).not.toContain('role="alert"');
});
