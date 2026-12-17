import { resumeRound } from './review/rounds';
import { listenUrl } from '@/libraryRoutes';
import { HeatmapCalendar } from '@/components/common/HeatmapCalendar';
import { reviewUrl } from '@/navigation';
import { useCurriculum } from '@/hooks/useCurriculum';
import { LastFeedback } from './learning/GuidedLesson';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronRight, Disc3, House, KeyRound, Layers, AudioLines } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useWordProgressAll } from '@/hooks/useApi';
import { TodayPlanCard } from './learning/TodayPlanCard';
import { readPosition } from './listening/podcast/freeListening';

export function Interests() {
  const saved = readPosition();
  const time =
    saved && `${Math.floor(saved.seconds / 60)}:${String(saved.seconds % 60).padStart(2, '0')}`;
  const items = [
    {
      title: saved?.episode.title ?? 'The First Flight',
      description: time ? `Resume at ${time}` : 'Listen to short stories',
      icon: saved?.episode.id === 'the-little-red-key' ? KeyRound : AudioLines,
      color: 'bg-[#d4f4ef] text-[#d83a32]',
      to: listenUrl(saved?.episode.id ?? 'the-first-flight'),
    },
    {
      title: 'My Cozy Home',
      description: 'Read about life at home',
      icon: House,
      color: 'bg-[#cbd7ff] text-[#2449ba]',
      to: '/library/read/a1-reading-9',
    },
    {
      title: 'Love Paradise',
      description: 'Bilingual lyrics · LyrLoop',
      icon: Disc3,
      color: 'bg-[#ffe3c5] text-navy',
      to: '/library/music/V0n5McA-jxY',
    },
  ];
  return (
    <Card padding="lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xl font-bold sm:text-2xl">Explore by interest</h2>
        <Link
          className="grid size-11 place-items-center rounded-control text-accent hover:bg-soft"
          to="/library"
          aria-label="Browse the library"
        >
          <ArrowRight />
        </Link>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {items.map(({ title, description, icon: Icon, color, to }) => {
          return (
            <li key={to}>
              <Link
                className="group flex h-full items-center gap-3 rounded-control border-2 border-divider p-3 hover:bg-canvas"
                state={{ origin: 'today' }}
                to={to}
              >
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-control ${color}`}
                >
                  <Icon size={22} strokeWidth={2.2} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span lang="en" className="block font-bold group-hover:underline sm:text-lg">
                    {title}
                  </span>
                  <span className="mt-1 block text-sm text-muted sm:text-base">{description}</span>
                </span>
                <ChevronRight className="shrink-0 text-muted" size={20} />
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ReviewSummary() {
  const { data } = useWordProgressAll();
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
  const resume = resumeRound(false);
  const due = data?.filter((word) => word.nextReview <= today).length ?? 0;
  if (!resume && !due) return null;
  const to = resume ? '/review/words' : '/review/words?count=5';
  const action = resume ? 'Resume review' : 'Review words';
  return (
    <Card padding="sm" className="border-2 border-divider">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-control bg-soft text-accent">
          <Layers size={19} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Vocabulary review</h2>
          <p className="text-sm text-muted">
            {due === 1 ? '1 word due' : due ? `${due} words due` : 'Review in progress'}
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-control bg-soft px-3 text-sm font-semibold text-accent hover:brightness-95 max-sm:ml-auto"
          state={{ origin: 'today' }}
          to={to}
        >
          {action}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </Card>
  );
}

function ChapterReviewSummary() {
  const { data, isError } = useCurriculum();
  const pending = (data?.reviews ?? [])
    .filter((item) => !item.result)
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = pending.filter((item) => item.available);
  const next = pending[0];
  const status = due.length
    ? `${due.length} ${due.length === 1 ? 'review' : 'reviews'} due`
    : next
      ? `Next review · ${next.due.split('-').reverse().join('/')}`
      : data
        ? 'No chapter reviews scheduled'
        : isError
          ? 'Could not load the review schedule'
          : 'Loading review schedule…';

  return (
    <Card padding="sm" className="border-2 border-divider">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-control bg-soft text-accent">
          <CalendarDays size={19} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Chapter review</h2>
          <p className="text-sm text-muted">{status}</p>
        </div>
        {next && (
          <Link
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline"
            to={due[0] ? reviewUrl(due[0].sessionKey, due[0].offset) : '/review'}
            state={{ origin: 'today' }}
          >
            {due.length ? 'Review now' : 'View schedule'}
          </Link>
        )}
      </div>
    </Card>
  );
}

export function Dashboard() {
  const feedbackSession = useLocation().state?.feedbackSession;
  return (
    <div className="mx-auto max-w-[84rem] space-y-5 px-4 py-6 sm:px-8 lg:space-y-7 lg:py-10">
      <h1 className="sr-only">Today</h1>
      {feedbackSession && <LastFeedback sessionKey={feedbackSession} />}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start lg:gap-7">
        <TodayPlanCard />
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <ChapterReviewSummary />
          <ReviewSummary />
          <HeatmapCalendar compact />
        </div>
      </div>
      <Interests />
    </div>
  );
}
