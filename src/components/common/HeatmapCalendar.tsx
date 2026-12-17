import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { useCurriculum } from '@/hooks/useCurriculum';
import http from '@/services/http';
import { Card } from '../ui/Card';
import { Notice } from '../ui/Notice';

type Day = {
  complete?: boolean;
  minutes?: number;
  required?: number;
  done?: number;
};
type Calendar = {
  current: number;
  best: number;
  total: number;
  pending: boolean;
  day: string;
  days: Record<string, Day>;
};
const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const stamp = (d: string) => d.split('-').reverse().join('/');
const week = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const delta = 86400000;

export function HeatmapCalendar({ compact = false }: { compact?: boolean }) {
  const { data: course } = useCurriculum();
  const [selected, setSelected] = useState('');
  const query = useQuery({
    queryKey: ['learning', 'curriculum', 'A1', 'calendar', course?.day],
    enabled: !!course?.day,
    staleTime: 0,
    refetchInterval: (q) => (q.state.data?.pending ? 60000 : false),
    queryFn: async () => {
      return (await http.get<Calendar>('/learning/curriculum/calendar')).data;
    },
  });
  const data = query.data;
  if (query.isError)
    return (
      <Notice state="error" onRetry={() => void query.refetch()}>
        Could not load the study calendar.
      </Notice>
    );
  if (!data) return null;
  const { day, days } = data;
  const focus = compact ? day : selected || day;
  const first = Date.parse(focus.slice(0, 7) + '-01');
  const month = (offset: number) => {
    const d = new Date(first);
    d.setUTCMonth(d.getUTCMonth() + offset);
    return date(+d);
  };
  const count = compact ? 7 : (Date.parse(month(1)) - first) / delta;
  const row = days[focus];
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Flame className="text-orange-600" aria-hidden />
          Current streak · {data.current} days
        </h2>
        {compact ? (
          <Link to="/progress" className="font-semibold text-accent">
            Study calendar →
          </Link>
        ) : (
          <p className="text-sm text-muted">
            Longest streak · {data.best} days · {data.total} completed days
          </p>
        )}
      </div>
      {compact && !course?.dayPlan && (
        <p className="rounded-control bg-soft p-3 text-sm">
          Choose “Plan today” before you study to count toward your streak. You can still study freely.
        </p>
      )}
      {data.pending && (
        <p className="text-sm text-accent">
          Nộp trước 01:00 để giữ chuỗi hôm qua. Nếu giao lại chính bài đó hôm nay, kết quả sẽ tính
          cho hôm nay.
        </p>
      )}
      {!compact && (
        <div className="flex justify-between items-center">
          <button
            className="grid size-11 place-items-center rounded-control hover:bg-soft"
            aria-label="Previous month"
            onClick={() => setSelected(month(-1))}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => setSelected('')} className="font-bold text-accent">
            {focus.slice(5, 7)}/{focus.slice(0, 4)} · Today
          </button>
          <button
            className="grid size-11 place-items-center rounded-control hover:bg-soft disabled:opacity-30"
            disabled={month(1) > day}
            aria-label="Next month"
            onClick={() => setSelected(month(1))}
          >
            <ChevronRight />
          </button>
        </div>
      )}
      <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
        {!compact &&
          week.map((w) => (
            <span className="text-muted" key={w}>
              {w}
            </span>
          ))}
        {Array.from({ length: count }, (_, i) => {
          const ms = compact ? Date.parse(day) + (i - 6) * delta : first + i * delta;
          const key = date(ms);
          const d = days[key];
          const status = d?.complete ? 'Plan complete' : d?.required ? 'Plan incomplete' : 'No plan';
          const label = stamp(key) + ' · ' + status;
          const style =
            (d?.complete ? 'bg-highlight text-positive' : 'bg-canvas text-muted') +
            ' flex items-center justify-center rounded-lg font-semibold ' +
            (key === focus ? 'ring-2 ring-accent ring-offset-1 ' : '');
          return compact ? (
            <div key={key} title={label} aria-label={label}>
              <div className="mb-2 text-xs text-muted">
                {week[(new Date(ms).getUTCDay() + 6) % 7]}
              </div>
              <div className={style + ' h-9'}>
                {d?.complete ? <Check size={18} /> : Number(key.slice(8))}
              </div>
            </div>
          ) : (
            <button
              key={key}
              type="button"
              aria-label={label}
              aria-pressed={focus === key}
              title={label}
              style={{
                gridColumnStart: i === 0 ? ((new Date(ms).getUTCDay() + 6) % 7) + 1 : undefined,
              }}
              disabled={key > day}
              onClick={() => setSelected(key)}
              className={style + ' h-11 disabled:opacity-30 sm:h-14'}
            >
              {i + 1}
              {d?.complete && <Check size={14} strokeWidth={3} />}
            </button>
          );
        })}
      </div>
      {!compact && (
        <>
          <p aria-live="polite" className="rounded-control bg-canvas p-3">
            <strong>{stamp(focus)}</strong> ·{' '}
            {row?.complete
              ? `Plan complete · ${row.done}/${row.required} activities`
              : row?.required
                ? 'Plan incomplete'
                : 'No plan'}
          </p>
        </>
      )}
    </Card>
  );
}
