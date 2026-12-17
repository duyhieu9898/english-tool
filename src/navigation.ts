import { matchPath } from 'react-router-dom';
import type { Curriculum, SessionSummary } from '@/types/curriculum';

export const paths = {
  curriculum: '/curriculum/:chapterId?',
  session: '/study/:sessionKey',
  unit: '/study/:sessionKey/:unitSlug',
  legacySession: '/curriculum/:chapterId/:sessionKey',
  legacyUnit: '/curriculum/:chapterId/:sessionKey/units/:unitId',
  review: '/review/chapter/:sessionKey/:offset',
};

export function studyRoute(path: string) {
  return matchPath(paths.unit, path) ?? matchPath(paths.session, path);
}

export function navigationFor(path: string) {
  const section = path.split('/')[1];
  const legacy = ['vocabulary', 'grammar', 'reading', 'listening'].includes(section);
  const group = legacy ? '/library' : ['learning', 'study'].includes(section) ? '/curriculum' : '/' + section;
  const focus = Boolean(
    matchPath('/library/:skill/:level/:lessonId', path) ||
    matchPath('/progress/trials/:skill/:taskId', path) ||
    studyRoute(path) ||
    matchPath(paths.legacyUnit, path) ||
    matchPath(paths.review, path) ||
    matchPath('/review/words', path) ||
    matchPath('/review/phrases', path) ||
    (['/library', '/curriculum'].includes(group) && matchPath('/:section/:parent/:id', path)),
  );
  return { group, focus };
}

export const chapterForSession = (key: string) => key.split('.s')[0];
export const sessionUrl = (key: string) => '/study/' + encodeURIComponent(key);
export const unitUrl = (key: string, id: string) => {
  const prefix = key + '.';
  return sessionUrl(key) + '/' + encodeURIComponent(id.startsWith(prefix) ? id.slice(prefix.length) : id);
};

export function legacyStudyUrl(chapterId: string, sessionKey: string, unitId?: string) {
  if (chapterForSession(sessionKey) !== chapterId) return;
  return unitId ? unitUrl(sessionKey, unitId) : sessionUrl(sessionKey);
}
export const reviewUrl = (key: string, offset: number) => '/review/chapter/' + key + '/' + offset;

export function nextTask(plan: Curriculum['dayPlan']) {
  if (!plan) return;
  return plan.items.find((i) => !i.done && (plan.complete || !i.optional));
}

export function todayTarget(data: Curriculum) {
  const plan = data.dayPlan;
  if (!plan) return;
  const item = nextTask(plan);
  if (item?.offsetDays)
    return {
      url: reviewUrl(item.sessionKey, item.offsetDays),
      label: plan.complete ? 'Review more' : 'Review now',
      title: item.title,
    };
  const session = data.chapters.flatMap((c) => c.sessions).find((s) => s.key === data.currentKey);
  if (!item && plan.complete)
    return {
      url: session?.nextUnitId ? unitUrl(session.key, session.nextUnitId) : '/library',
      label: 'Study more',
      title: session?.title ?? 'Explore the library',
      session,
    };
  if (!item || !session || item.id !== session.nextUnitId || item.sessionKey !== session.key)
    return;
  return {
    url: unitUrl(session.key, item.id),
    label: plan.complete ? 'Study more' : session.started ? 'Continue studying' : 'Start studying',
    title: item.title,
    session,
  };
}

export function unitStatus(session: SessionSummary, currentKey: string | null, id: string) {
  if (session.completedUnitIds?.includes(id)) return 'done';
  if (session.key !== currentKey || session.completed || session.nextUnitId !== id)
    return 'blocked';
  return 'active';
}

export function staleAssignment(data: Curriculum, day: string | null, id: string) {
  return (
    day !== null && (data.dayPlan?.day !== day || !data.dayPlan?.items.some((i) => i.id === id))
  );
}

export function lessonBack(origin: unknown, chapter: string) {
  if (origin === 'today') return { url: '/', label: 'Back to Today' };
  if (origin === 'progress')
    return { url: '/progress?chapter=' + encodeURIComponent(chapter), label: 'Back to Progress' };
  if (origin === 'review') return { url: '/review', label: 'Back to Review' };
  return { url: '/curriculum/' + chapter, label: 'Back to ' + chapter };
}
