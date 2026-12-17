import { EstimatedDuration } from '@/components/ui/EstimatedDuration';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { TimeBudget } from '@/components/TimeBudget';
import { useCurriculum, useSessionAction } from '@/hooks/useCurriculum';
import { nextTask, todayTarget } from '@/navigation';
import type { Curriculum } from '@/types/curriculum';
import { useState, useEffect, useRef, type ReactNode } from 'react';

type PlanProps = {
  data: Curriculum;
  onStart: () => void;
  pending?: boolean;
  failed?: boolean;
  budget?: ReactNode;
};

export function PlanView({ data, onStart, pending, failed, budget }: PlanProps) {
  const plan = data.dayPlan;
  const target = todayTarget(data);
  const next = nextTask(plan);
  const required = plan?.items.filter((i) => !i.optional) ?? [];
  const chapter = data.chapters.find((c) => c.sessions.some((s) => s.key === data.currentKey));
  const session = chapter?.sessions.find((s) => s.key === data.currentKey);
  const finished = !session && !data.reviews.some((r) => r.available && !r.result);
  const done = required.filter((item) => item.done).length;
  return (
    <Card padding="none" className={cn('overflow-hidden border-2', plan?.complete ? 'border-positive/40' : 'border-divider')}>
      <section aria-labelledby="today-plan-title">
        <header className={cn(
          'space-y-4 p-4 sm:p-6',
          plan?.complete ? 'border-b border-positive/30 bg-highlight text-positive' : 'bg-navy text-white',
        )}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="today-plan-title" className="text-xl font-bold">Today’s plan</h2>
              {plan?.complete ? (
                <p role="status" className="mt-2 inline-flex items-center gap-2 rounded-full bg-positive px-3 py-1.5 text-sm font-bold text-highlight">
                  <CircleCheck size={17} aria-hidden />
                  Plan completed
                </p>
              ) : plan && (
                <p className="mt-1 text-sm text-white/75">
                  {done} of {required.length} activities complete
                </p>
              )}
            </div>
            {(!finished || plan) && <div className="text-ink">{budget}</div>}
          </div>
          {!plan && (
            <div>
              <p className="font-semibold">{session?.title ?? (finished ? 'You finished A1' : 'Chapter review')}</p>
              {!finished && (
                <p className="mt-1 text-sm text-white/75">Choose a study time to plan today’s activities.</p>
              )}
            </div>
          )}
        </header>
        <div className="space-y-4 p-4 sm:p-6">
          {plan && (
            <ol className="space-y-2">
              {plan.items.map((item, index) => (
                <li
                  key={item.id}
                  aria-current={item === next ? 'step' : undefined}
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-control border-2 border-transparent px-2 py-2 aria-[current=step]:bg-soft aria-[current=step]:font-semibold aria-[current=step]:text-accent',
                    item.done && 'border-positive/25 bg-highlight text-positive',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {item.done ? (
                      <>
                        <CircleCheck size={17} className="shrink-0" aria-hidden />
                        <span className="sr-only">Completed</span>
                      </>
                    ) : <span className="shrink-0">{index + 1}.</span>}
                    <span>{item.optional && 'Optional · '}{item.title}</span>
                  </span>
                  <EstimatedDuration minutes={item.estimatedMinutes} />
                </li>
              ))}
            </ol>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {target && (
              <Button disabled={pending} onClick={onStart}>
                {pending ? 'Opening…' : target.label}
                <ArrowRight size={18} aria-hidden />
              </Button>
            )}
            {!plan && finished && <Link to="/library" className="font-semibold text-accent underline">Open Library</Link>}
            {chapter && session && (
              <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline" to={'/curriculum/' + chapter.id}>
                {chapter.id} · {chapter.title} · Session {session.order}/{chapter.sessions.length} →
              </Link>
            )}
            {plan && !target && (
              <Link to="/curriculum" className="font-semibold text-accent underline">
                Check progress in Curriculum
              </Link>
            )}
          </div>
          {failed && <Notice state="error">Could not open this activity. Try again.</Notice>}
        </div>
      </section>
    </Card>
  );
}

export function TodayPlanCard({ continueOnly = false }: { continueOnly?: boolean } = {}) {
  const { data, isError, refetch, isFetchedAfterMount } = useCurriculum();
  const start = useSessionAction();
  const navigate = useNavigate();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  if (isError || !data || !isFetchedAfterMount)
    return isError ? (
      <Notice state="error" onRetry={() => void refetch()}>
        Could not load your plan.
      </Notice>
    ) : (
      <Notice state="loading">Loading your plan…</Notice>
    );
  async function open() {
    const target = data && todayTarget(data);
    if (!target || opening) return;
    setOpening(true);
    setFailed(false);
    try {
      const fresh = await refetch({ throwOnError: true });
      if (!mounted.current) return;
      const course = fresh.data;
      const task = course && todayTarget(course);
      if (
        !task ||
        task.url !== target.url ||
        data?.day !== course?.day ||
        data?.dayPlan?.version !== course?.dayPlan?.version
      ) {
        setFailed(true);
        return;
      }
      if (task.session && !task.session.started)
        await start.mutateAsync({ key: task.session.key, action: 'start' });
      const assigned = nextTask(course?.dayPlan);
      if (!mounted.current) return;
      navigate(task.url + (assigned ? '?day=' + course?.day : ''), { state: { origin: 'today' } });
    } catch {
      setFailed(true);
    } finally {
      setOpening(false);
    }
  }
  if (continueOnly) {
    const target = todayTarget(data);
    if (!target || data.dayPlan?.complete) return null;
    return (
      <div>
        <Button onClick={open} disabled={opening}>Continue · {target.title} →</Button>
        {failed && <Notice state="error">The plan changed. Check Today to continue.</Notice>}
      </div>
    );
  }
  return (
    <PlanView
      data={data}
      budget={<TimeBudget />}
      onStart={open}
      pending={opening}
      failed={failed}
    />
  );
}
