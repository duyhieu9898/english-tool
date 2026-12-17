import type { Curriculum } from '@/types/curriculum';
import { useCurriculum } from '@/hooks/useCurriculum';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import http from '@/services/http';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import { Clock3, Pencil } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Field';
import { AriaDialog, DialogTrigger, DialogTriggerButton } from './ui/AriaDialog';
function duration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${rest ? ' ' + rest + ' min' : ''}`;
}

export function TimeBudget({ defaults = false }: { defaults?: boolean } = {}) {
  return defaults ? <BudgetForm defaults /> : <DailyBudget />;
}
function DailyBudget() {
  const { data, refetch } = useCurriculum();
  const today = data?.day;
  useEffect(() => {
    if (!today) return;
    const next = Date.parse(today + 'T00:00:00+07:00') + 86400000;
    const timer = window.setTimeout(() => void refetch(), Math.max(1000, next - Date.now() + 500));
    return () => window.clearTimeout(timer);
  }, [today, refetch]);
  if (!data?.day) return null;
  return <BudgetForm key={data.day} defaults={false} day={data.day} plan={data.dayPlan} />;
}
function BudgetForm({
  defaults,
  day,
  plan,
}: {
  defaults: boolean;
  day?: string;
  plan?: Curriculum['dayPlan'];
}) {
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState(plan);
  const request = useRef({ minutes: 0, id: '' });
  const completed = plan?.items.reduce((sum, i) => sum + (i.done ? i.estimatedMinutes : 0), 0) ?? 0;
  const client = useQueryClient();
  const assignment = useMutation({
    networkMode: 'always',
    mutationFn: (minutes: number) => {
      if (!base) return http.put('/learning/curriculum/day', { day, minutes });
      if (request.current.minutes !== minutes)
        request.current = { minutes, id: crypto.randomUUID() };
      return http.patch('/learning/curriculum/day', {
        day,
        minutes,
        version: base.version,
        requestId: request.current.id,
      });
    },
    onSuccess: () => setOpen(false),
    onSettled: () => client.invalidateQueries({ queryKey: ['learning', 'curriculum'] }),
  });

  const key = defaults ? 'lingome.defaultBudget' : 'lingome.dayBudget';
  const [savedMinutes, setMinutes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (
        saved &&
        (defaults || saved.day === day) &&
        Number.isInteger(saved.minutes) &&
        saved.minutes > 0 &&
        saved.minutes <= 1440
      )
        return Number(saved.minutes);
    } catch {
      /* Use the default when browser storage is unavailable. */
    }
    try {
      const goal = JSON.parse(localStorage.getItem('lingome.defaultBudget') ?? 'null')?.minutes;
      if (Number.isInteger(goal) && goal > 0 && goal <= 1440) return Number(goal);
    } catch {
      /* optional */
    }
    return 30;
  });
  const minutes = plan?.minutes ?? savedMinutes;
  const [draft, setDraft] = useState('');
  const [temporary, setTemporary] = useState(false);
  return (
    <>
      <DialogTrigger
        isOpen={open}
        onOpenChange={(next) => {
          if (next) {
            if (assignment.isPending) return;
            assignment.reset();
            setBase(plan);
            request.current = { minutes: 0, id: '' };
            setDraft(String(minutes));
          }
          setOpen(next);
        }}
      >
        <DialogTriggerButton
          className="inline-flex min-h-11 items-center gap-2 rounded-control bg-surface px-3 text-sm font-semibold hover:bg-soft"
          aria-label={`${defaults ? 'Change default study time' : "Change today's study time"}, ${duration(minutes)}`}
          aria-disabled={assignment.isPending || undefined}
        >
          <Clock3 size={19} aria-hidden />
          {!defaults && (plan ? 'Edit time · ' : 'Plan today · ')}
          {duration(minutes)}
          <Pencil size={16} className="text-accent" aria-hidden />
        </DialogTriggerButton>
        <AriaDialog title={defaults ? 'Default study time' : "Today's study time"}>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              const value = Number(draft);
              if (!defaults) {
                assignment.mutate(value);
                return;
              }
              setMinutes(value);
              try {
                localStorage.setItem(key, JSON.stringify({ day, minutes: value }));
                setTemporary(false);
              } catch {
                setTemporary(true);
              }
              setOpen(false);
            }}
          >
            <label className="block font-semibold">
              Custom duration (minutes)
              <Input
                className="mt-3"
                autoFocus
                required
                type="number"
                min="1"
                max="1440"
                step="1"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
            <div className="flex gap-2">
              {[15, 30, 45, 60].map((n) => (
                <button
                  className="min-h-11 flex-1 text-sm rounded-control bg-soft font-bold text-accent aria-pressed:bg-action aria-pressed:text-navy"
                  type="button"
                  key={n}
                  aria-pressed={Number(draft) === n}
                  onClick={() => setDraft(String(n))}
                >
                  {duration(n)}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted">
              {defaults
                ? 'Used on days without a custom study time.'
                : !plan
                  ? 'Activities are planned using estimated durations. You can adjust your study time at any point.'
                  : plan.complete
                    ? 'You finished your plan for today. Extra activities are optional.'
                    : completed > 0 && Number(draft) > 0 && Number(draft) <= completed
                      ? 'You have completed about ' +
                        completed +
                        ' min. This goal will close the plan for today and keep unfinished work for later.'
                      : 'You have completed about ' +
                        completed +
                        ' min. Increase the goal to add activities or reduce it to remove unstarted activities. Drafts are kept.'}{' '}
              You can take a break at any time.
            </p>
            {base?.version !== plan?.version ? (
              <p role="alert" className="text-danger">
                Your plan changed in another tab. Close and reopen to see the new goal.
              </p>
            ) : (
              assignment.isError && (
                <p role="alert" className="text-danger">
                  {isAxiosError(assignment.error) && assignment.error.response?.status === 422
                    ? 'No activities are available for this plan. Check the curriculum.'
                    : 'Could not save the plan. Try again.'}
                </p>
              )
            )}
            <Button
              type="submit"
              fullWidth
              disabled={
                assignment.isPending ||
                base?.version !== plan?.version ||
                Number(draft) === plan?.minutes
              }
            >
              {defaults
                ? 'Save study time'
                : assignment.isPending
                  ? 'Planning…'
                  : plan
                    ? 'Update plan'
                    : 'Plan today'}
            </Button>
          </form>
        </AriaDialog>
      </DialogTrigger>
      {temporary && (
        <span role="status" className="text-sm">
          Saved for this visit only.
        </span>
      )}
    </>
  );
}
