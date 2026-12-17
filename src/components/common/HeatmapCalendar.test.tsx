import { expect, test, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HeatmapCalendar } from './HeatmapCalendar';

vi.mock('@/hooks/useCurriculum', () => ({
  useCurriculum: () => ({ data: { day: '2028-02-29', dayPlan: {} } }),
}));
vi.mock('@/services/http', () => ({ default: {} }));
vi.mock('@/utils/cn', () => ({ cn: (...styles: string[]) => styles.join(' ') }));
vi.mock('@tanstack/react-query', () => ({
  useQuery: () => ({
    data: {
      day: '2028-02-29',
      current: 1,
      best: 3,
      total: 7,
      days: Object.fromEntries(
        [0, 1, 299, 300, 899, 900, 1799, 1800, 3599, 3600, 0].map((seconds, i) => [
          '2028-02-' + (19 + i),
          { seconds, ...(i === 10 && { complete: true, required: 2, done: 2, minutes: 30 }) },
        ]),
      ),
    },
  }),
}));
test('calendar marks a completed plan independently of recorded time', () => {
  const html = renderToStaticMarkup(<HeatmapCalendar />);
  const cells = html.match(/<button[^>]*aria-pressed[^>]*>/g) ?? [];
  expect(cells).toHaveLength(29);
  expect(cells[27]).toContain('No plan');
  expect(cells[28]).toContain('Plan complete');
  expect(html).toContain('2/2 activities');
});
test('dashboard shows exactly seven dates from the same calendar', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <HeatmapCalendar compact />
    </MemoryRouter>,
  );
  expect(html).not.toContain('22/02/2028');
  expect(html).toContain('23/02/2028');
  expect(html).toContain('29/02/2028 · Plan complete');
  expect(html).toContain('Current streak · 1 days');
});
