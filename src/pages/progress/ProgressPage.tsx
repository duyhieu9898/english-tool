import { AriaSelect } from '@/components/ui/AriaSelect';
import { CircleCheck } from 'lucide-react';
import { HeatmapCalendar } from '@/components/common/HeatmapCalendar';
import { lazy, Suspense, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import { readLegacyListeningAttempt } from '@/services/legacyListening';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import type { LearningPlan } from '@/types';
import { unitUrl } from '@/navigation';
import { todayListeningHref } from '../listening/podcast/todayListening';
import { useCurriculum } from '@/hooks/useCurriculum';
import http from '@/services/http';
const ModuleStats = lazy(() => import('./ModuleStats'));
type Attempt = {
  responses?: { label: string; value: string }[];
  answer?: string;
  stepId: string;
  title: string;
  submittedAt: string;
  minutes?: number;
  score?: number;
  total?: number;
  source: string;
  firstHelp?: string;
  familiar?: string;
  help?: string;
};
type RecordItem = {
  startedAt?: string;
  completedAt?: string;
  sessionKey: string;
  attempts: Attempt[];
  reviews: {
    submittedAt: string;
    offset: number;
    minutes?: number;
    remembered?: number;
    help: boolean;
  }[];
};
const duration = (n: number) =>
  n >= 60 ? Math.floor(n / 60) + ' hr ' + (n % 60) + ' min' : n + ' min';
const stamp = (s: string) =>
  new Date(s).toLocaleString('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    dateStyle: 'short',
    timeStyle: 'short',
  });
function Attempts({ record }: { record: RecordItem }) {
  return (
    <div className="space-y-4 pb-4">
      {[...new Set(record.attempts.map((a) => a.stepId))].map((id) => {
        const entries = record.attempts.filter((a) => a.stepId === id);
        return (
          <div key={id}>
            <h4 className="font-bold">{entries[0].title}</h4>
            {entries.map((a, i) => (
              <div key={i} className="mt-2 rounded-control bg-canvas p-3">
                <p className="font-semibold text-accent">
                  {i ? 'Attempt ' + (i + 1) : a.familiar?.startsWith('Đã gặp') ? 'Review again' : 'First attempt'}{' '}
                  {a.total != null && ' · ' + a.score + '/' + a.total} ·{' '}
                  {a.source === 'app'
                    ? 'Auto scored'
                    : a.source === 'reported'
                      ? 'Self scored'
                      : 'Self assessment'}
                </p>
                {a.responses?.length ? (
                  <dl className="my-3 space-y-2">
                    {a.responses.map(({ label, value }, index) => (
                      <div key={index}>
                        <dt className="text-sm text-muted">{label}</dt>
                        <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{a.answer}</p>
                )}
                {a.minutes && <p>Self reported · {duration(a.minutes)}</p>}
                <small className="text-muted">{stamp(a.submittedAt)}</small>
              </div>
            ))}
          </div>
        );
      })}
      {record.reviews.map((r) => (
        <p key={r.offset}>
          Ôn +{r.offset} · {r.remembered !== undefined && `Nhớ ${r.remembered}/4 · `}{' '}
          {r.help ? 'With help' : 'From memory'} · {r.minutes ? duration(r.minutes) : 'No time recorded'}{' '}
          · {stamp(r.submittedAt)}
        </p>
      ))}
    </div>
  );
}
function LegacyHistory() {
  const legacy = readLegacyListeningAttempt();
  const restore = useMutation({ mutationFn: api.getLearningPlan, onSuccess: () => refetch() });

  const { data, isError, refetch } = useQuery({
    queryKey: ['learning', 'trials'],
    staleTime: 0,
    queryFn: async () =>
      (await http.get<Pick<LearningPlan, 'units' | 'legacyTaskId'>>('/learning/curriculum/trials'))
        .data,
  });
  if (!data)
    return isError ? (
      <Notice state="error" onRetry={() => void refetch()}>
        Could not load study history.
      </Notice>
    ) : (
      <Notice state="loading">Loading…</Notice>
    );
  const tasks = data.units.filter((unit) => unit.taskId);
  return (
    <div className="grid gap-3 pt-4">
      {!tasks.length && !data.legacyTaskId && <p>No trial attempts yet.</p>}
      {legacy && !data.legacyTaskId && (
        <div>
          <button
            type="button"
            disabled={restore.isPending}
            className="py-2 font-semibold text-accent"
            onClick={() => restore.mutate()}
          >
            Import the earlier VOA result from this device
          </button>
          {(restore.isError || (restore.isSuccess && !restore.data.legacyTaskId)) && (
            <p role="alert">Could not import the result. Try again.</p>
          )}
        </div>
      )}
      {tasks.map((unit) => (
        <Link
          key={unit.id}
          className="text-accent underline"
          to={
            unit.skill === 'reading'
              ? '/progress/trials/reading/' + encodeURIComponent(unit.taskId!)
              : todayListeningHref({ id: unit.taskId!, episodeId: unit.episodeId })
          }
        >
          {unit.title} ·{' '}
          {unit.firstScore
            ? `Lượt đầu ${unit.firstScore.score}/${unit.firstScore.total}`
            : 'Resume trial'}
        </Link>
      ))}
      {data.legacyTaskId && (
        <Link
          className="text-accent underline"
          to={todayListeningHref({ episodeId: 'voa-hello-im-anna', id: data.legacyTaskId })}
        >
          VOA trial result
        </Link>
      )}
    </div>
  );
}
export function ProgressPage() {
  const plan = useCurriculum();
  const history = useQuery({
    queryKey: ['learning', 'curriculum', 'A1', 'history'],
    queryFn: async () => (await http.get<RecordItem[]>('/learning/curriculum/progress')).data,
    staleTime: 0,
    enabled: !!plan.data,
  });
  const { sessionKey } = useParams();
  const [params, setParams] = useSearchParams();
  const selected = params.get('chapter');
  const trials = params.get('trials') === '1';
  const [stats, show] = useState(false);
  const chapters = plan.data?.chapters ?? [];
  if (sessionKey) {
    const owner = chapters.find((c) => c.sessions.some((s) => s.key === sessionKey));
    const session = owner?.sessions.find((s) => s.key === sessionKey);
    const record = history.data?.find((r) => r.sessionKey === sessionKey);
    const pending = plan.data?.reviews.filter(
      (r) =>
        r.sessionKey === sessionKey &&
        !r.result &&
        !record?.reviews.some((x) => x.offset === r.offset),
    );
    return (
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <Link
          className="inline-block py-2 font-semibold text-accent"
          to={owner ? '/progress?chapter=' + owner.id : '/progress'}
        >
          ← Về Tiến độ
        </Link>
        {plan.isError || history.isError ? (
          <Notice state="error" onRetry={() => void (plan.isError ? plan : history).refetch()}>
            Could not load study history.
          </Notice>
        ) : plan.isPending || history.isPending ? (
          <Notice state="loading">Loading history…</Notice>
        ) : !session ? (
          <h1>Session not found.</h1>
        ) : (
          <>
            <header className="space-y-2">
              <p className="font-semibold text-muted">
                {owner?.id} · Buổi {session.order} · Xem lại
              </p>
              <h1 className="text-heading font-bold">{session.title}</h1>
              {record?.startedAt && <p>Started · {stamp(record.startedAt)}</p>}
              {record?.completedAt && <Notice state="success">Completed · {stamp(record.completedAt)}</Notice>}
            </header>
            <Card padding="lg" className="space-y-4">
              <h2 className="text-xl font-bold">Saved results</h2>
              {!record?.attempts.length && (
                <p>{record ? 'No results saved for individual steps.' : 'No attempts for this session.'}</p>
              )}
              {record && <Attempts record={record} />}
              {pending?.map((r) => (
                <p key={r.offset}>
                  Ôn +{r.offset} · {r.due} · {r.available ? 'Due' : 'Not due yet'}
                </p>
              ))}
            </Card>
            {session.key === plan.data.currentKey && session.nextUnitId ? (
              <Link
                className="inline-block rounded-control bg-action px-5 py-3 font-bold text-navy"
                state={{ origin: 'progress' }}
                to={unitUrl(session.key, session.nextUnitId)}
              >
                {session.started ? 'Continue' : 'Start studying'}
              </Link>
            ) : (
              <Link className="font-bold text-accent" to={'/curriculum/' + owner?.id}>
                View curriculum →
              </Link>
            )}
          </>
        )}
      </div>
    );
  }
  const chapter =
    chapters.find((c) => c.id === selected) ??
    chapters.find((c) => c.sessions.some((s) => s.key === plan.data?.currentKey)) ??
    chapters[0];
  const rows =
    history.data?.filter((r) => chapter?.sessions.some((s) => s.key === r.sessionKey)) ?? [];
  const minutes = rows.flatMap((r) => r.attempts).reduce((n, a) => n + (a.minutes ?? 0), 0);
  const review = rows.flatMap((r) => r.reviews).reduce((n, a) => n + (a.minutes ?? 0), 0);
  const done = chapter?.sessions.filter((s) => s.completed).length ?? 0;
  const emptyHistory = !!chapter && history.isSuccess && rows.length === 0;
  return (
    <div className="mx-auto max-w-[84rem] space-y-6 px-4 py-6 sm:px-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-heading font-bold tracking-tight">Progress</h1>
        <div className="flex items-center gap-2 font-semibold">
          <Link className="text-accent" to="/">
            Today’s plan →
          </Link>
        </div>
      </header>
      {plan.isError ? (
        <Notice state="error" onRetry={() => void plan.refetch()}>
          Could not load the curriculum.
        </Notice>
      ) : chapter ? (
        <>
          <AriaSelect
            label="Chapter"
            value={chapter.id}
            options={chapters.map((c) => ({ value: c.id, label: c.id + ' · ' + c.title }))}
            onChange={(value) => setParams({ chapter: value })}
          />
          <Card
            padding={emptyHistory ? 'sm' : 'md'}
            className="grid items-center gap-4 bg-navy text-white md:grid-cols-[2fr_3fr]"
          >
            <div>
              <h2 className="text-xl font-bold">
                {done} of {chapter.sessions.length} sessions
              </h2>
              {history.data && (minutes > 0 || review > 0) && (
                <p>
                  Self reported · {duration(minutes)} curriculum · {duration(review)} chapter review
                </p>
              )}
            </div>
            <div className="flex gap-1.5">
              {chapter.sessions.map((s) => (
                <span
                  key={s.key}
                  title={s.title}
                  className={
                    'h-4 flex-1 rounded-full ' +
                    (s.completed ? 'bg-action' : 'bg-white/20')
                  }
                />
              ))}
            </div>
          </Card>
        </>
      ) : (
        <Notice state="loading">Loading progress…</Notice>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Card padding={emptyHistory ? 'sm' : 'md'} className="space-y-3">
            <h2 className="text-xl font-bold">Study history</h2>
            {history.isError ? (
              <Notice state="error" onRetry={() => void history.refetch()}>
                Could not load study history.
              </Notice>
            ) : history.isPending ? (
              <Notice state="loading">Loading history…</Notice>
            ) : !rows.length ? (
              <p className="text-sm text-muted">Complete an activity to see your results here.</p>
            ) : (
              chapter?.sessions.map((s) => {
                const r = rows.find((row) => row.sessionKey === s.key);
                if (!r) return null;
                const scored = r.attempts.find((a) => a.total);
                return (
                  <Link
                    key={s.key}
                    to={'/progress/sessions/' + s.key}
                    data-completed={s.completed || undefined}
                    className="block rounded-control border-2 border-divider px-3 hover:bg-canvas data-[completed=true]:border-positive/25 data-[completed=true]:bg-highlight"
                  >
                    <div className="py-4 font-bold">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        Session {s.order} · {s.title}
                        {s.completed && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-positive">
                            <CircleCheck size={16} aria-hidden /> Completed
                          </span>
                        )}
                      </span>
                      <span className="mt-2 block text-sm font-medium text-accent">
                        {scored
                          ? (scored.familiar?.startsWith('Đã gặp') ? 'Review again · ' : 'First attempt · ') +
                            scored.score +
                            '/' +
                            scored.total +
                            (scored.firstHelp || scored.help
                              ? ' · ' + (scored.firstHelp ?? scored.help)
                              : '')
                          : s.completed ? null : 'In progress'}
                      </span>
                      <span className="text-sm text-accent">View results →</span>
                    </div>
                  </Link>
                );
              })
            )}
            <Link
              className="inline-block py-2 font-bold text-accent"
              to={'/curriculum/' + (chapter?.id ?? '')}
            >
              View curriculum →
            </Link>
          </Card>
        </div>
        <HeatmapCalendar />
      </div>
      <section>
        <button
          type="button"
          className="min-h-11 text-left font-semibold text-accent"
          aria-expanded={trials}
          onClick={() => {
            const next = new URLSearchParams(params);
            if (trials) next.delete('trials');
            else next.set('trials', '1');
            setParams(next, { replace: true });
          }}
        >
          {trials ? 'Hide' : 'View'} trial history
        </button>
        {trials && <LegacyHistory />}
      </section>
      <details onToggle={(e) => show(e.currentTarget.open)}>
        <summary className="cursor-pointer py-3 font-bold text-accent">
          Vocabulary and extra practice
        </summary>
        {stats && (
          <Suspense fallback="Loading…">
            <ModuleStats />
          </Suspense>
        )}
      </details>
    </div>
  );
}
