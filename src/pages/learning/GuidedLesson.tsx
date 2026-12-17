import { AriaSelect } from '@/components/ui/AriaSelect';
import { sessionUrl } from '@/navigation';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Clock3 } from 'lucide-react';
import { useGuidedWork, useSaveReview } from '@/hooks/useCurriculum';
import type {
  SessionSummary,
  StepResult,
  StudyStep,
  ChapterReview,
  GuidedWork,
} from '@/types/curriculum';
import { Notice } from '@/components/ui/Notice';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TodayPlanCard } from './TodayPlanCard';
import { StepForm } from './StepForm';

function Entry({ result, step, index }: { result: StepResult; step: StudyStep; index: number }) {
  return (
    <div className="space-y-2 border-t border-divider py-4 text-sm">
      <p className="font-bold text-accent">
        {index === 0 ? 'First attempt' : 'Attempt ' + (index + 1)} ·{' '}
        {result.source === 'app'
          ? 'Auto scored'
          : result.source === 'reported'
            ? 'Tự ghi'
            : 'Self assessment'}{' '}
        {result.total !== undefined && `· ${result.score}/${result.total}`}
      </p>
      {step.fields.map(({ id, label }) => {
        const v = result.values[id];
        if (!v || ['total', 'correct'].includes(id)) return null;
        return (
          <p key={id} className="break-words whitespace-pre-wrap">
            <span className="text-muted">{label} · </span>
            {Array.isArray(v) ? v.join(', ') : v === 'yes' ? 'Đã thử' : v}
          </p>
        );
      })}
      {result.guidance && <p className="rounded-control bg-soft p-3">{result.guidance}</p>}
      {result.details?.map((item, index) => (
        <div key={index} className="space-y-1">
          <p className={item.correct ? 'font-semibold text-positive' : 'font-semibold text-danger'}>
            {item.correct ? '✓ Đúng' : 'Chưa đúng'} · {item.skill ?? item.explanation}
          </p>
          {!item.correct && item.reason && (
            <>
              <p>{item.explanation}</p>
              <p>{item.reason}</p>
              {item.replay && (
                <audio controls preload="none" className="w-full" aria-label="Nghe lại đoạn liên quan"
                  src={import.meta.env.BASE_URL + 'listening/a1/voa-hello-im-anna.mp3#t=' + item.replay.join(',')} />
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function Review({
  item,
  phrases,
  direct = false,
}: {
  item: ChapterReview;
  phrases: string[];
  direct?: boolean;
}) {
  const save = useSaveReview();
  const general = item.sessionKey && item.sessionKey !== 'A1.1.s3';
  const [started, begin] = useState(direct);
  const [revealed, show] = useState(false);
  const [help, setHelp] = useState(false);
  const [remembered, setRemembered] = useState<string | null>(null);
  return (
    <div className="space-y-3 border-t border-divider py-4">
      <h3 className="font-bold">
        {item.title && item.title + ' · '}Ngày +{item.offset} ·{' '}
        {item.due.split('-').reverse().join('/')} · Dự kiến 10 phút
      </h3>
      {item.result ? (
        <Notice state="success">
          Đã ôn · {item.result.remembered !== undefined && `Nhớ ${item.result.remembered}/4 cụm · `}{' '}
          {item.result.help ? 'With help' : 'From memory'}
        </Notice>
      ) : item.available && !started ? (
        <Button onClick={() => begin(true)}>Start review</Button>
      ) : item.available ? (
        <form
          data-study-clock={'review:' + (item.sessionKey ?? 'A1.1.s3') + '.review' + item.offset}
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!general && remembered === null) return;
            save.mutate({
              sessionKey: item.sessionKey,
              minutes: Number(new FormData(e.currentTarget).get('minutes')) || undefined,
              offset: item.offset,
              remembered: general ? undefined : Number(remembered),
              help,
            });
          }}
        >
          <p>
            {general
              ? (item.prompt ?? 'Ôn lại nội dung của buổi học rồi tự kiểm.')
              : item.offset === 2
                ? 'Che mẫu và tự giới thiệu bằng bốn cụm đã chọn.'
                : 'Dùng một hồ sơ khác, hỏi lại thông tin còn thiếu.'}
          </p>
          {general ? (
            <Link
              className="text-accent underline"
              state={{ origin: 'review' }}
              to={sessionUrl(item.sessionKey!)}
            >
              Xem lại buổi gốc
            </Link>
          ) : revealed ? (
            <p className="font-semibold">{phrases.join(' · ')}</p>
          ) : (
            <button
              type="button"
              className="text-accent underline"
              onClick={() => {
                show(true);
                setHelp(true);
              }}
            >
              Xem cụm gợi ý
            </button>
          )}
          <label className="block">
            Phút tự ghi (tùy chọn){' '}
            <input
              className="w-24 rounded-control bg-canvas p-3"
              name="minutes"
              type="number"
              min="1"
              max="1440"
            />
          </label>
          {!general && (
            <div className="space-y-2">
              <span className="block text-sm font-semibold">Phrases recalled</span>
              <AriaSelect
                label="Phrases recalled"
                isRequired
                value={remembered}
                placeholder="Choose a count"
                options={[0, 1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))}
                onChange={setRemembered}
              />
            </div>
          )}
          <label className="block">
            <input
              type="checkbox"
              checked={help}
              disabled={revealed}
              onChange={(e) => setHelp(e.target.checked)}
            />{' '}
            Có dùng trợ giúp
          </label>
          <Button disabled={save.isPending || (!general && remembered === null)}>Save review</Button>
          {save.isError && <Notice state="error">Could not save. Try again.</Notice>}
        </form>
      ) : (
        <p className="text-muted">Chưa đến lịch</p>
      )}
    </div>
  );
}
function Results({ work, retry }: { work: GuidedWork; retry: (id: string) => void }) {
  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">Kết quả từng bước</h2>
      {work.steps.map((step) => {
        if (step.id === 'finish') return null;
        const entries = work.submissions.filter((item) => item.stepId === step.id);
        if (!entries.length) return null;
        const first = entries[0];
        const latest = entries[entries.length - 1];
        return (
          <details
            key={step.id}
            className="rounded-control bg-canvas px-3"
            open={work.completed && entries.length > 1 && work.submissions.at(-1)?.stepId === step.id}
          >
            <summary className="cursor-pointer py-3 font-semibold">
              {step.title}{' '}
              {latest.total !== undefined && (
                <span className="text-sm font-medium text-muted">
                  · {entries.length > 1 && 'Gần nhất '}{latest.score}/{latest.total}
                </span>
              )}{' '}
              {first.values.familiar === 'Đã gặp · tính là ôn' && ' · Ôn'}
            </summary>
            {entries.map((r, i) => (
              <Entry key={r.attemptId} result={r} step={step} index={i} />
            ))}
            {work.completed && (
              <Button variant="secondary" size="sm" className="mb-3" onClick={() => retry(step.id)}>
                Luyện lại bước này
              </Button>
            )}
          </details>
        );
      })}
    </Card>
  );
}
export function Takeaways({ work, retry }: { work: GuidedWork; retry?: (id: string) => void }) {
  const latest = new Map(work.submissions.map((entry) => [entry.stepId, entry]));
  const strengths = new Set<string>();
  const gaps: { step: StudyStep; reasons: string[]; guidance?: string }[] = [];
  const self: { step: StudyStep; guidance?: string }[] = [];
  for (const step of work.steps) {
    const result = latest.get(step.id);
    if (!result || step.id === 'finish') continue;
    const reasons: string[] = [];
    for (const detail of result.details ?? []) {
      if (detail.correct) strengths.add(detail.skill ?? detail.explanation);
      else reasons.push(detail.reason ?? detail.explanation);
    }
    if (!result.details?.length && result.total && Number(result.score) < result.total)
      reasons.push('Xem lại kết quả đã ghi ở lượt trước.');
    for (const field of step.fields) {
      const value = result.values[field.id];
      if (typeof value === 'string' && ['Chưa nắm ý', 'Cần luyện thêm', 'Muốn luyện lại', 'Cần sửa', 'Còn thiếu thông tin', 'Cần gợi ý'].includes(value))
        reasons.push(field.label + ' · ' + value);
    }
    if (reasons.length) gaps.push({ step, reasons, guidance: result.guidance });
    else if (result.source === 'self') self.push({ step, guidance: result.guidance });
  }
  const note = latest.get('finish')?.values.note || latest.get('speak')?.values.note;
  return (
    <div className="space-y-4 rounded-control bg-soft p-4">
      <h3 className="font-bold">Kết quả lần làm gần nhất</h3>
      <p className="text-sm text-muted">Tổng kết dùng lượt gần nhất của từng bước.</p>
      {strengths.size > 0 && (
        <section>
          <h4 className="font-bold">Đã làm đúng</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 sm:columns-2">
            {[...strengths].map((skill) => <li key={skill} className="break-inside-avoid">{skill}</li>)}
          </ul>
        </section>
      )}
      {gaps.length > 0 ? (
        <section>
          <h4 className="font-bold">Cần luyện thêm</h4>
          {gaps.map(({ step, reasons, guidance }) => (
            <div key={step.id} className="mt-2 rounded-control bg-surface p-3">
              <ul className="list-disc space-y-1 pl-5">
                {reasons.map((reason, index) => <li key={index}>{reason}</li>)}
              </ul>
              {guidance && <p className="mt-2 text-sm">{guidance}</p>}
              {retry && (
                <button type="button" className="min-h-11 text-left font-bold text-accent" onClick={() => retry(step.id)}>
                  Luyện lại · {step.title} →
                </button>
              )}
            </div>
          ))}
        </section>
      ) : strengths.size > 0 && <p>Bạn đã trả lời đúng tất cả câu được chấm ở lượt gần nhất của từng bước.</p>}
      {self.length > 0 && (
        <details className="rounded-control bg-surface px-3 text-sm">
          <summary className="cursor-pointer py-3 font-bold">Mẫu tự đối chiếu</summary>
          <ul className="space-y-3 pb-3">
            {self.map(({ step, guidance }) => (
              <li key={step.id}>
                <p className="font-semibold">{step.title}</p>
                {guidance && <p>{guidance}</p>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {note && <p className="break-words">Bạn muốn luyện · {note}</p>}
    </div>
  );
}

export function LastFeedback({ sessionKey }: { sessionKey: string }) {
  const { data } = useGuidedWork(sessionKey);
  const result = data?.submissions.at(-1);
  const step = data?.steps.find((item) => item.id === result?.stepId);
  if (!step || (!result?.details?.length && !result?.guidance)) return null;
  return <Card padding="sm"><h2 className="font-bold">{step.title}</h2>
    <Entry result={result} step={step} index={0} /></Card>;
}

export function GuidedLesson({ session }: { session: SessionSummary }) {
  const { data: work, isError, refetch } = useGuidedWork(session.key);
  const [retry, setRetry] = useState('');
  if (!work)
    return (
      <div className="mx-auto max-w-xl p-5">
        {isError ? (
          <Notice state="error" onRetry={() => void refetch()}>
            Chưa mở được buổi học.
          </Notice>
        ) : (
          <Notice state="loading">Đang mở bài…</Notice>
        )}
      </div>
    );
  const index = work.steps.findIndex((step) =>
    retry ? step.id === retry : !work.submissions.some((s) => s.stepId === step.id),
  );
  const active = work.steps[index];
  const firstLesson = session.key === 'A1.1.s1';
  const previousStep = !retry && index > 0 ? work.steps[index - 1] : undefined;
  const previousResult = previousStep && work.submissions.find(
    (item) => item.stepId === previousStep.id,
  );
  const phrases = work.submissions.find((s) => s.stepId === 'recall')?.values.phrases;
  const first = work.submissions.find((s) => s.stepId === 'first')?.values;
  const read = work.submissions.find((s) => s.stepId === 'read')?.values;
  const listening = work.submissions.find((s) => s.stepId === 'listen')?.values;
  const compare =
    active?.id === 'write' && first
      ? (session.key === 'A1.7.s15'
          ? [read?.answer0 ?? read?.answer, read?.answer1, read?.answer2 ?? read?.backup]
          : [first.detail, listening?.note]
        )
          .filter(Boolean)
          .join(' · ')
      : active?.id === 'ending'
        ? work.submissions.find((s) => s.stepId === 'predict')?.values.answer
        : active?.id === 'listen'
          ? work.submissions.find((s) => s.stepId === 'first')?.values.detail
          : active?.id === 'compare'
            ? work.submissions.find((s) => s.stepId === 'digits')?.values.answer0 ??
              work.submissions.find((s) => s.stepId === 'digits')?.values.number
            : active?.id === 'letters'
              ? work.submissions.find((s) => s.stepId === 'spell')?.values.answer0 ??
                work.submissions.find((s) => s.stepId === 'spell')?.values.name
              : undefined;
  const minutes = work.submissions.find((s) => s.stepId === 'finish')?.values.minutes;
  const finishing = active?.id === 'finish';
  const retryStep = (id: string) => {
    setRetry(id);
    window.scrollTo(0, 0);
  };
  const results = work.submissions.length > 0 && <Results work={work} retry={retryStep} />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
      <h1 className="my-5 text-heading font-bold">{session.title}</h1>
      {firstLesson && active?.id === 'form' && (
        <p className="mb-5 max-w-2xl text-muted">
          Cuối buổi, bạn sẽ đọc được thông tin trên thẻ, nhận ra chi tiết trong một đoạn giới thiệu
          và dùng mẫu <span lang="en">My name is…</span> để giới thiệu tên.
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,1fr)]">
        <div className="min-w-0 space-y-5">
          {finishing && (
            <>
              <Takeaways work={work} />
              {results}
            </>
          )}
          {!finishing && previousStep && previousResult && (previousResult.details?.length || previousResult.guidance) && (
            <Card padding="sm">
              <h2 className="font-bold">{previousStep.title} · Kết quả vừa nộp</h2>
              <Entry result={previousResult} step={previousStep} index={0} />
            </Card>
          )}
          {active ? (
            <Card
              data-study-clock={'study:' + (active.unitId ?? session.key + '.' + active.id)}
              padding="lg"
              className="space-y-5"
            >
              {retry ? (
                <button className="text-accent underline" onClick={() => setRetry('')}>
                  Về kết quả
                </button>
              ) : !finishing && (
                <ProgressBar
                  progress={(index / work.steps.length) * 100}
                  label={`Bước ${index + 1}/${work.steps.length}`}
                />
              )}
              {compare && (
                <div className="rounded-control bg-highlight p-4">
                  <p className="text-sm font-semibold text-positive">
                    {active.id === 'write'
                      ? 'Ghi chú trước đó · Kiểm tra lại trước khi viết'
                      : 'Bạn đã ghi ở bước trước'}
                  </p>
                  <p className="mt-1 break-words text-xl font-bold">{compare}</p>
                </div>
              )}
              <StepForm
                key={active.id}
                step={active}
                firstPlays={!retry && typeof first?.plays === 'string' ? first.plays : undefined}
                sessionKey={session.key}
                workId={work.id}
                retry={!!retry}
                afterSave={() => {
                  if (retry) setRetry('');
                  window.scrollTo(0, 0);
                }}
                nextTitle={work.steps[index + 1]?.title}
              />
            </Card>
          ) : (
            <Card padding="lg" className="space-y-5">
              <Notice state="success">
                Đã hoàn thành buổi {session.order}
                {minutes && ` · ${minutes} phút tự ghi`}
              </Notice>
              <Takeaways work={work} retry={retryStep} />
              <TodayPlanCard continueOnly />
              {work.reviews.length > 0 && (
                <section id="review">
                  <h2 className="mb-3 text-xl font-bold">Chapter review</h2>
                  {work.reviews.map((item) => (
                    <Review
                      key={item.offset}
                      item={item}
                      phrases={Array.isArray(phrases) ? phrases : []}
                    />
                  ))}
                </section>
              )}
              <div className="flex flex-wrap gap-5">
                <Link className="rounded-control bg-action px-5 py-4 font-bold text-navy" to="/">
                  Back to Today
                </Link>
                <Link to="/curriculum" className="py-4 font-semibold text-accent">
                  Xem buổi tiếp theo
                </Link>
              </div>
            </Card>
          )}
          {!finishing && active?.id !== 'predict' && results}
        </div>
        <Card className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Clock3 size={18} />
            Dự kiến {session.estimatedMinutes} phút
          </h2>
          <ol className="space-y-2">
            {work.steps.map((step, i) => {
              const submitted = work.submissions.some((s) => s.stepId === step.id);
              return (
              <li
                key={step.id}
                aria-current={i === index ? 'step' : undefined}
                data-completed={submitted && i !== index || undefined}
                className="flex items-center gap-3 rounded-control border-2 border-transparent p-3 aria-[current=step]:bg-soft aria-[current=step]:font-bold aria-[current=step]:text-accent data-[completed=true]:border-positive/25 data-[completed=true]:bg-highlight data-[completed=true]:text-positive"
              >
                {submitted ? (
                  <><CircleCheck className="shrink-0" size={20} aria-hidden /><span className="sr-only">Completed</span></>
                ) : (
                  <span className="w-5 text-center">{i + 1}</span>
                )}
                <span>{step.title}</span>
                {step.estimatedMinutes && (
                  <span className="ml-auto shrink-0 text-sm">~{step.estimatedMinutes} phút</span>
                )}
              </li>
              );
            })}
          </ol>
          {active?.id !== 'predict' && (
            <Link className="block py-2 font-semibold text-accent" to="/library?tab=listen">
              Free listening
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}
