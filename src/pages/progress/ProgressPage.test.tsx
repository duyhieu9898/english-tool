import { expect, test } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProgressPage } from './ProgressPage';
import { navigationFor } from '@/navigation';

function render(key: string, active = false) {
  const client = new QueryClient();
  const base = ['learning', 'curriculum', 'A1'];
  const sessionKey = 'A1.2.s3';
  const submittedAt = '2026-12-17T00:00:00Z';
  client.setQueryData(base, {
    currentKey: active ? sessionKey : null,
    chapters: [
      {
        id: 'A1.2',
        sessions: [
          { key: sessionKey, title: 'Family', started: true, order: 3, nextUnitId: 'read' },
        ],
      },
    ],
    reviews: [{ sessionKey, offset: 7, due: '2026-12-24' }],
  });
  client.setQueryData(
    [...base, 'history'],
    [
      {
        sessionKey,
        attempts: [1, 3].map((score) => ({
          stepId: 'a',
          title: 'Read',
          score,
          total: 3,
          submittedAt,
          source: 'app',
          responses: [{ label: 'Name', value: 'Anna' }],
        })),
        reviews: [{ offset: 2, remembered: 4, submittedAt }],
      },
    ],
  );
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/progress/sessions/' + key]}>
        <Routes>
          <Route path="/progress/sessions/:sessionKey" element={<ProgressPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
test('history preserves the first score, retries, answers and reviews without study controls', () => {
  const html = render('A1.2.s3');
  for (const label of [
    '1/3',
    '3/3',
    'Anna',
    'Attempt 2',
    'Nhớ 4/4',
    '2026-12-24',
    '/progress?chapter=A1.2',
  ])
    expect(html).toContain(label);
  expect(html).not.toMatch(/data-study-clock|<form|<input|\/study\//);
});
test('only the current session offers an explicit resume link', () => {
  expect(render('A1.2.s3', true)).toContain('/study/A1.2.s3/read');
  expect(render('missing')).toContain('Session not found.');
  for (const skill of ['reading', 'listening'])
    expect(navigationFor('/progress/trials/' + skill + '/1')).toEqual({
      group: '/progress',
      focus: true,
    });
});
