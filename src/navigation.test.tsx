import { describe, it, expect } from 'vitest';
import { MemoryRouter, matchPath } from 'react-router-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  todayTarget,
  paths,
  navigationFor,
  staleAssignment,
  unitStatus,
  lessonBack,
  legacyStudyUrl,
} from './navigation';
import { PlanView } from './pages/learning/TodayPlanCard';
import type { Curriculum } from './types/curriculum';

const key = 'A1.1.s1',
  id = key + '.u1',
  day = '2026-12-17';
const item = { sessionKey: key, id, estimatedMinutes: 10, title: 'Đọc hồ sơ', done: false };
const session = {
  key,
  nextUnitId: id,
  order: 1,
  title: 'Làm quen',
  estimatedMinutes: 30,
  started: false,
  completed: false,
  types: [],
  reviewAnchor: false,
};
const data: Curriculum = {
  day,
  level: 'A1',
  curriculumVersion: '1.2',
  estimatedMinutes: 30,
  optionalMinutes: 0,
  sessionCount: 1,
  currentKey: key,
  reviews: [],
  chapters: [
    {
      id: 'A1.1',
      order: 1,
      title: 'Tên',
      estimatedMinutes: 30,
      optionalMinutes: 0,
      reviewMinutes: 0,
      sessions: [session],
    },
  ],
};
const plan = { day, minutes: 10, estimatedMinutes: 10, complete: false, version: 1, items: [item] };
const course = { ...data, dayPlan: plan };
function view(data: Curriculum) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <PlanView data={data} onStart={() => {}} budget={<button>Lên kế hoạch</button>} />
    </MemoryRouter>,
  );
}
describe('9.1', () => {
  it('offers planning only before assignment', () => {
    expect(todayTarget(data)).toBeUndefined();
    expect(view(data).match(/<button/g)).toHaveLength(1);
    expect(view(course)).toContain('Start studying');
  });
  it('resumes exactly the current unit', () => {
    const task = todayTarget({
      ...course,
      chapters: [{ ...data.chapters[0], sessions: [{ ...session, started: true }] }],
    })!;
    expect(task.label).toBe('Continue studying');
    expect(task.url).toBe('/study/A1.1.s1/u1');
    expect(matchPath(paths.unit, task.url)?.params).toEqual({
      sessionKey: key,
      unitSlug: 'u1',
    });
    expect(navigationFor(task.url)).toEqual({ group: '/curriculum', focus: true });
  });
  it.each([2, 7])('prioritizes scheduled review +%i over a session', (offset) => {
    const review = {
      ...item,
      sessionKey: 'A1.1.s3',
      offsetDays: offset,
      id: 'A1.1.s3.review' + offset,
      title: 'Ôn',
    };
    const next = {
      ...course,
      dayPlan: { ...plan, items: [{ ...item, optional: true }, review, item] },
    };
    const task = todayTarget(next)!;
    expect(matchPath(paths.review, task.url)?.params).toEqual({
      sessionKey: 'A1.1.s3',
      offset: String(offset),
    });
    expect(navigationFor(task.url)).toEqual({ group: '/review', focus: true });
    expect(view(next)).toContain('Review now');
    expect(view(next)).not.toContain('Start studying');
  });
  it('keeps extra work optional after closure', () => {
    const done = {
      ...course,
      dayPlan: { ...plan, complete: true, items: [{ ...item, done: true }] },
    };
    expect(todayTarget({ ...done, currentKey: null })?.url).toBe('/library');
    expect(view({ ...done, currentKey: null })).toContain('Study more');
  });
  it('maps saved curriculum links to the same study destinations', () => {
    expect(legacyStudyUrl('A1.1', key, id)).toBe('/study/A1.1.s1/u1');
    expect(legacyStudyUrl('A1.1', key)).toBe('/study/A1.1.s1');
    expect(legacyStudyUrl('A1.2', key, id)).toBeUndefined();
    expect(navigationFor('/study/A1.1.s1')).toEqual({ group: '/curriculum', focus: true });
  });
  it('rejects removed, outdated, future and cross-session units', () => {
    expect(staleAssignment(course, day, id)).toBe(false);
    expect(staleAssignment(course, '2026-12-16', id)).toBe(true);
    expect(staleAssignment(course, day, 'removed')).toBe(true);
    expect(unitStatus(session, key, id)).toBe('active');
    expect(unitStatus(session, key, key + '.u2')).toBe('blocked');
    expect(unitStatus(session, 'A1.2.s1', id)).toBe('blocked');
    expect(unitStatus({ ...session, completedUnitIds: [id] }, key, id)).toBe('done');
    expect(todayTarget({ ...course, currentKey: null })).toBeUndefined();
  });
  it('keeps the correct menu and a safe return path', () => {
    expect(navigationFor('/grammar/a1/1')).toEqual({ group: '/library', focus: true });
    expect(navigationFor('/curriculum/A1.1').focus).toBe(false);
    expect(lessonBack('today', 'A1.1').url).toBe('/');
    expect(lessonBack('progress', 'A1.1').url).toBe('/progress?chapter=A1.1');
    expect(lessonBack('https://example.org', 'A1.1').url).toBe('/curriculum/A1.1');
  });
});
