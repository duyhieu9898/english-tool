import { EstimatedDuration } from '@/components/ui/EstimatedDuration';
import { AriaSelect } from '@/components/ui/AriaSelect';
import { chapterForSession, sessionUrl, unitUrl, unitStatus, staleAssignment, nextTask } from '@/navigation';
import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, Circle, CircleCheck, Play, Map } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useCurriculum } from '@/hooks/useCurriculum';
import type { ChapterSummary, Curriculum } from '@/types/curriculum';
import { SessionGuide, OptionalMaterials } from './SessionGuide';

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours
    ? `${hours} hr${minutes % 60 ? ' ' + (minutes % 60) + ' min' : ''}`
    : `${minutes} min`;
}
function ChapterList({ plan, chapter }: { plan: Curriculum; chapter: ChapterSummary }) {
  const navigate = useNavigate();

  const chapterNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const list = chapterNav.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;
    const y = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (y < 0 || y + active.offsetHeight > list.clientHeight) {
      list.scrollTop += y - (list.clientHeight - active.offsetHeight) / 2;
    }
  }, [chapter.id]);
  return (
    <div className="contents lg:block lg:space-y-5 lg:sticky lg:top-5">
      <div className="space-y-2 lg:hidden">
        <span className="block text-sm font-semibold">Choose a chapter</span>
        <AriaSelect
          label="Choose a chapter"
          className="w-full"
          value={chapter.id}
          options={plan.chapters.map((c) => ({ value: c.id, label: c.id + ' · ' + c.title }))}
          onChange={(value) => navigate('/curriculum/' + value)}
        />
      </div>
      <Card className="hidden lg:block">
        <h2 className="mb-4 flex items-center gap-3 px-3 text-2xl font-bold">
          <Map aria-hidden size={24} />
          Chapter
        </h2>
        <nav
          ref={chapterNav}
          aria-label="Chapters"
          className="max-h-[56dvh] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:var(--muted)_transparent]"
        >
          {plan.chapters.map((c) => (
            <Link
              key={c.id}
              to={'/curriculum/' + c.id}
              aria-current={c.id === chapter.id ? 'page' : undefined}
              data-completed={c.sessions.length > 0 && c.sessions.every((s) => s.completed) || undefined}
              className="flex items-center gap-4 rounded-control border-2 border-transparent px-3 py-4 font-semibold hover:bg-canvas aria-[current=page]:bg-soft aria-[current=page]:text-accent focus-visible:-outline-offset-4 data-[completed=true]:border-positive/25 data-[completed=true]:bg-highlight data-[completed=true]:text-positive"
            >
              <span className="w-12 shrink-0 text-sm">{c.id}</span>
              <span className="flex-1">{c.title}</span>
              {c.sessions.length > 0 && c.sessions.every((s) => s.completed) ? (
                <><CircleCheck size={19} aria-hidden /><span className="sr-only">Completed</span></>
              ) : (
                <ChevronRight size={18} />
              )}
            </Link>
          ))}
        </nav>
      </Card>
    </div>
  );
}

function ChapterSessions({
  chapter,
  currentKey,
}: {
  chapter: ChapterSummary;
  currentKey: string | null;
}) {
  const count = chapter.sessions.length;
  const done = chapter.sessions.filter((s) => s.completed).length;
  return (
    <Card padding="lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold sm:text-3xl">{chapter.title}</h2>
        <span className="font-semibold text-accent">
          {done}/{count} sessions
        </span>
      </div>
      <ProgressBar className="mt-5" progress={(100 * done) / count} />
      <p className="mt-4 text-muted">
        {duration(chapter.estimatedMinutes)} core · {duration(chapter.optionalMinutes)} optional
      </p>
      <p className="mt-1 text-sm text-muted">Includes {chapter.reviewMinutes} min of scheduled review.</p>
      <ol className="my-5 space-y-1">
        {chapter.sessions.map((s) => {
          const active = s.key === currentKey;
          const Icon = active ? Play : s.completed ? CircleCheck : Circle;
          return (
            <li key={s.key}>
              <Link
                to={active && s.nextUnitId ? unitUrl(s.key, s.nextUnitId) : sessionUrl(s.key)}
                aria-current={active ? 'step' : undefined}
                data-completed={s.completed || undefined}
                className={`flex items-center gap-3 rounded-control border-2 border-transparent px-2 py-4 sm:gap-5 sm:px-4 data-[completed=true]:border-positive/25 data-[completed=true]:bg-highlight data-[completed=true]:text-positive ${active ? 'bg-navy text-white dark:bg-soft dark:ring-1 dark:ring-action' : 'hover:bg-canvas'}`}
              >
                <Icon
                  size={20}
                  className={`shrink-0 ${active ? 'text-action' : s.completed ? 'text-positive' : 'text-muted'}`}
                  aria-hidden
                />
                <span className="w-5 text-center">{s.order}</span>
                <div className="min-w-0 flex-1">
                  <span className="font-semibold sm:text-lg">{s.title}</span>
                  {s.started && !s.completed && s.unitCount && (
                    <span className="block text-sm">
                      Completed {s.completedUnitIds?.length ?? 0}/{s.unitCount} activities
                    </span>
                  )}
                  {s.types.includes('Self-check') && (
                    <span className="block text-sm">Chapter check</span>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-right text-sm">
                  <span className={active ? 'font-bold text-action' : s.completed ? 'font-bold' : 'text-muted'}>
                    {active ? (s.started ? 'Continue' : 'Start') : s.completed ? 'Completed' : null}
                  </span>
                  <EstimatedDuration minutes={s.estimatedMinutes} />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
      <OptionalMaterials chapter={chapter} />
    </Card>
  );
}

export default function CurriculumPage() {
  const { chapterId, sessionKey, unitSlug } = useParams();
  const location = useLocation();
  const [params] = useSearchParams();
  const day = params.get('day');
  const today = location.state?.origin === 'today' || day !== null;
  const { data: plan, isError, refetch, isFetchedAfterMount } = useCurriculum();
  if (unitSlug && (!isFetchedAfterMount || isError))
    return (
      <div className="mx-auto max-w-xl p-5">
        <Link to={today ? '/' : '/curriculum'} className="hidden py-3 text-accent lg:block">
          ← Back
        </Link>
        {isError ? (
          <Notice state="error" onRetry={() => void refetch()}>
            Could not check progress.
          </Notice>
        ) : (
          <Notice state="loading">Checking progress…</Notice>
        )}
      </div>
    );
  if (!plan)
    return (
      <div className="mx-auto max-w-4xl p-6">
        {isError ? (
          <Notice state="error" onRetry={() => void refetch()}>
            Could not load the A1 curriculum.
          </Notice>
        ) : (
          <Notice state="loading">Loading the curriculum…</Notice>
        )}
      </div>
    );
  const current = plan.chapters.find((c) => c.sessions.some((s) => s.key === plan.currentKey));
  const targetChapter = sessionKey ? chapterForSession(sessionKey) : chapterId;
  const chapter = targetChapter
    ? plan.chapters.find((c) => c.id === targetChapter)
    : (current ?? plan.chapters[0]);
  const session = chapter?.sessions.find((s) => s.key === sessionKey);
  if (!chapter || (sessionKey && !session))
    return (
      <Card className="mx-auto mt-8 max-w-lg">
        <p>Chapter or session not found.</p>
        <Link className="text-accent underline" to="/curriculum">
          Back to Curriculum
        </Link>
      </Card>
    );
  if (session && unitSlug) {
    const scopedId = session.key + '.' + unitSlug;
    const knownIds = [session.nextUnitId, ...(session.completedUnitIds ?? [])];
    const unitId = knownIds.includes(scopedId) ? scopedId : unitSlug;
    const status = unitStatus(session, plan.currentKey, unitId);
    const removed = staleAssignment(plan, day, unitId);
    if (status === 'done') {
      const next = session.nextUnitId;
      const assigned = nextTask(plan.dayPlan);
      const state = {
        ...location.state,
        ...(today ? { origin: 'today' } : {}),
        studyNotice: session.completed ? 'Session complete.' : 'Activity complete.',
      };
      if (
        !removed &&
        next &&
        unitStatus(session, plan.currentKey, next) === 'active' &&
        (!today || (assigned?.sessionKey === session.key && assigned.id === next && !assigned.optional))
      ) {
        const target = unitUrl(session.key, next) + (day ? '?day=' + day : '');
        return <Navigate replace to={target} state={state} />;
      }
      if (session.completed) return <Navigate replace to={sessionUrl(session.key)} state={state} />;
      return <Navigate replace to={today ? '/' : sessionUrl(session.key)}
        state={{ ...state, feedbackSession: session.steps ? session.key : undefined }} />;
    }
    if (status !== 'active' || removed) {
      return (
        <Card className="mx-auto mt-8 max-w-xl space-y-5">
          <h1 className="text-xl font-bold">{session.title}</h1>
          <Notice state="empty">
            {removed
              ? 'This activity is no longer in the plan for today.'
              : 'This activity is unavailable or the link is invalid.'}
          </Notice>
          <Link
            className="hidden py-2 font-semibold text-accent lg:block"
            to={today ? '/' : '/curriculum/' + chapter.id}
          >
            {today ? 'Back to Today' : 'Back to ' + chapter.id}
          </Link>
        </Card>
      );
    }
  }
  if (session)
    return (
      <SessionGuide
        key={session.key}
        chapter={chapter}
        session={session}
        currentKey={plan.currentKey}
      />
    );
  return (
    <div className="mx-auto max-w-[84rem] px-4 py-6 sm:px-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:mb-9">
        <div>
          <h1 className="text-heading font-bold tracking-tight">Curriculum {plan.level}</h1>
          <p className="mt-3 text-muted sm:text-lg">
            {plan.chapters.length} chapters · {plan.sessionCount} sessions ·{' '}
            {duration(plan.estimatedMinutes)} core · {duration(plan.optionalMinutes)} optional
          </p>
        </div>
        {current && current.id !== chapter.id ? (
          <Link className="flex items-center gap-2 font-semibold text-accent" to="/curriculum">
            <ArrowLeft size={18} />
            Back to {current.id} in progress
          </Link>
        ) : (
          <Link className="hidden lg:flex items-center gap-2 font-semibold text-accent" to="/">
            Today
            <ArrowRight size={18} />
          </Link>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] lg:items-start lg:gap-7">
        <ChapterList plan={plan} chapter={chapter} />
        <ChapterSessions key={chapter.id} chapter={chapter} currentKey={plan.currentKey} />
      </div>
    </div>
  );
}
