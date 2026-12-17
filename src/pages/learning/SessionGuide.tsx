import { StudyBar } from '@/components/layout/StudyBar';
import { listenUrl, skillUrl } from '@/libraryRoutes';
import { lessonBack } from '@/navigation';
import { load, store } from '../library/storage';
import { useState } from 'react';
import { GuidedLesson } from './GuidedLesson';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Check, Clock3, Play } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { useChapter, useSessionAction } from '@/hooks/useCurriculum';
import type { ChapterDetail, ChapterSummary, SessionSummary } from '@/types/curriculum';

type Material = ChapterDetail['activities'][number];

function materialUrl(source: string) {
  if (/^https:\/\//i.test(source)) return source;
  const podcast = source.match(/\/podcast\/content\/([a-z0-9-]+)\.json$/);
  if (podcast) return listenUrl(podcast[1]);
  const lesson = source.match(/^a1-(reading|listening)-\d+$/);
  if (lesson) return skillUrl(lesson[1] === 'reading' ? 'reading' : 'listening', 'a1', source);
}
function materialLink(item: Material) {
  if (item.type === 'Từ' && /^\d+$/.test(item.code)) return skillUrl('vocabulary', 'a1', item.code);
  return materialUrl(item.source);
}
function GuideText({ text }: { text: string }) {
  // Only lesson links and emphasis are supported. Never inject HTML from the curriculum.
  return (
    <>
      {text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const href = materialUrl(link[2]);
          return href ? (
            <a
              key={index}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline underline-offset-4"
            >
              {link[1]}
              <ArrowUpRight aria-hidden size={16} className="inline" />
            </a>
          ) : (
            link[1]
          );
        }
        if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </>
  );
}
function Materials({ items }: { items: Material[] }) {
  return (
    <ul className="divide-y divide-divider">
      {items.map((item, index) => {
        const href = materialLink(item);
        return (
          <li key={index} className="py-3">
            {href ? (
              <a
                href={href}
                rel="noreferrer"
                target="_blank"
                className="inline-flex items-center gap-1 py-2 font-bold text-accent hover:underline"
              >
                {item.title}
                <ArrowUpRight className="shrink-0" size={18} />
              </a>
            ) : (
              <strong>{item.title}</strong>
            )}
            {item.optional && <span className="text-muted"> · {item.estimatedMinutes} phút</span>}
            <p className="text-sm leading-relaxed text-muted">{item.scope}</p>
          </li>
        );
      })}
    </ul>
  );
}
function ChapterResources({ chapter }: { chapter: ChapterSummary }) {
  const { data, isError, refetch } = useChapter(chapter.id);
  if (!data)
    return isError ? (
      <Notice state="error" onRetry={() => void refetch()}>
        Chưa tải được học liệu.
      </Notice>
    ) : (
      <Notice state="loading">Loading…</Notice>
    );
  return <Materials items={data.activities.filter((item) => item.optional)} />;
}
export function OptionalMaterials({ chapter }: { chapter: ChapterSummary }) {
  const [open, setOpen] = useState(false);
  if (!chapter.optionalMinutes) return null;
  return (
    <details
      className="rounded-control bg-canvas px-4"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer py-4 font-semibold text-accent">
        Học thêm tự chọn · {chapter.optionalMinutes} phút
      </summary>
      {open && <ChapterResources chapter={chapter} />}
    </details>
  );
}

export function SessionGuide({
  chapter,
  session,
  currentKey,
}: {
  chapter: ChapterSummary;
  session: SessionSummary;
  currentKey: string | null;
}) {
  const query = useChapter(chapter.id);
  const save = useSessionAction();
  const location = useLocation();
  const back = lessonBack(
    location.state?.origin ??
      (new URLSearchParams(location.search).has('day') ? 'today' : undefined),
    chapter.id,
  );
  const detail = query.data?.sessions.find((s) => s.key === session.key);
  const current = session.key === currentKey;
  const unit = session.currentUnit;
  const draftKey = 'answer.1.2.' + unit?.id;
  const [answer, setAnswer] = useState(() => load<string>(draftKey, ''));
  const checkpoint = unit?.completionRule === 'checkpoint';
  const done = session.completedUnitIds ?? [];
  if (session.started && session.steps)
    return <GuidedLesson session={session} />;
  const materials =
    query.data?.activities.filter(
      (a) =>
        a.sessionOrders.includes(session.order) &&
        materialLink(a) &&
        !detail?.instructions.includes(a.source) &&
        !detail?.assessmentSteps?.some((step) => step.includes(a.source)),
    ) ?? [];
  return (
    <div
      data-study-clock={unit ? 'study:' + unit.id : undefined}
      className="mx-auto max-w-5xl px-4 py-6 sm:px-8 lg:py-10"
    >
      <StudyBar
        rest={session.started && !session.completed}
        back={back}
        title={session.title}
        progress={unit ? 'Phần ' + (done.length + 1) + '/' + session.unitCount : chapter.id}
        pending={save.isPending}
      />
      <div className="my-5 flex items-center gap-4 text-muted">
        <span>
          Buổi {session.order}/{chapter.sessions.length}
        </span>
        <span className="inline-flex items-center gap-2">
          <Clock3 size={17} />
          {session.estimatedMinutes} phút
        </span>
      </div>
      <h1 className="mb-7 text-heading font-bold">{session.title}</h1>
      {!current && !session.completed && session.types.includes('Self-check') ? (
        <Notice state="empty">
          Bài tự kiểm được dành cho cuối chương. Đề bài và học liệu sẽ hiện khi bạn học đến buổi
          này.
        </Notice>
      ) : !current && !session.completed && session.steps ? (
        <Notice state="empty">Nội dung sẽ mở khi bạn đến buổi này.</Notice>
      ) : current && session.steps ? (
        <Card className="space-y-5" padding="lg">
          <h2 className="text-xl font-bold">In this session</h2>
          <ol className="list-inside list-decimal space-y-3">
            {session.steps.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
          <p className="text-muted">
            Kết quả được lưu sau mỗi bước. Nội dung đang nhập được giữ trên trình duyệt này.
          </p>
          <Button
            disabled={save.isPending}
            onClick={() => save.mutate({ key: session.key, action: 'start' })}
          >
            <Play size={18} />
            {save.isPending ? 'Opening…' : 'Start session'}
          </Button>
          {save.isError && <Notice state="error">Chưa mở được buổi học. Hãy thử lại.</Notice>}
        </Card>
      ) : !detail ? (
        query.isPending ? (
          <Notice state="loading">Đang tải giáo án…</Notice>
        ) : (
          <Notice state="error" onRetry={() => void query.refetch()}>
            Không tải được buổi học.
          </Notice>
        )
      ) : (
        <>
          <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
            <Card padding="lg">
              <h2 className="text-2xl font-bold">Instructions</h2>
              {detail.units?.length ? (
                <ol className="mt-3 flex flex-wrap gap-2 text-sm">
                  {detail.units.map((unit) => (
                    <li key={unit.id} className={session.completed || done.includes(unit.id)
                      ? 'rounded-control border-2 border-positive/25 bg-highlight px-3 py-2 text-positive'
                      : 'rounded-control border-2 border-transparent bg-soft px-3 py-2'}>
                      {session.completed || done.includes(unit.id)
                        ? '✓ '
                        : session.currentUnit?.id === unit.id
                          ? 'Đang học · '
                          : ''}
                      {unit.title} · ~{unit.estimatedMinutes} phút
                    </li>
                  ))}
                </ol>
              ) : null}
              <p className="mt-4 text-lg leading-loose">
                <GuideText text={detail.instructions} />
              </p>
              {detail.units?.some((unit) => unit.completionHint) && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-accent">
                    Khi nào hoàn thành từng phần?
                  </summary>
                  <ul className="mt-3 space-y-2">
                    {detail.units.map((unit) => (
                      <li key={unit.id}>
                        <strong>{unit.title}</strong> · {unit.completionHint}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-muted">
                    Điểm đúng sai giúp chọn nội dung cần ôn. Bạn không cần đạt 100%.
                  </p>
                </details>
              )}
              {detail.assessmentSteps && (
                <ol className="mt-5 list-decimal space-y-4 pl-5 leading-relaxed">
                  {detail.assessmentSteps.map((step) => (
                    <li key={step}>
                      <GuideText text={step} />
                    </li>
                  ))}
                </ol>
              )}
              {materials.length > 0 && (
                <div className="mt-5 border-t border-divider pt-5">
                  <h3 className="font-bold">Study materials</h3>
                  <Materials items={materials} />
                </div>
              )}
            </Card>
            <div className="space-y-4">
              <Card className="bg-highlight">
                <h2 className="text-xl font-bold text-positive">Self-check</h2>
                <p className="mt-3 leading-relaxed">
                  <GuideText text={detail.selfCheck} />
                </p>
                {session.reviewAnchor && (
                  <p className="mt-4 font-semibold">
                    Ôn lại sau {query.data?.reviewOffsetsDays.join(' và ')} ngày.
                  </p>
                )}
              </Card>
              {session.completed ? (
                <>
                  <Notice state="success">Đã xác nhận tự học.</Notice>
                  <Link className="block py-3 font-bold text-accent" to="/">
                    Back to Today
                  </Link>
                </>
              ) : current ? (
                <Card className="space-y-4">
                  {unit ? (
                    <>
                      <p className="font-semibold text-accent" role="status">
                        Phần {done.length + 1}/{session.unitCount} · ~{unit.estimatedMinutes} phút
                      </p>
                      <h3 className="text-xl font-bold">{unit.title}</h3>
                      <p>{detail.units?.find((u) => u.id === unit.id)?.completionHint}</p>
                      {checkpoint && (
                        <label className="block">
                          Câu trả lời lần đầu
                          <textarea
                            className="mt-2 w-full rounded-control border-2 border-divider bg-canvas p-3"
                            maxLength={1500}
                            value={answer}
                            onChange={(e) => {
                              setAnswer(e.target.value);
                              store(draftKey, e.target.value);
                            }}
                          />
                        </label>
                      )}
                      <Button
                        fullWidth
                        disabled={save.isPending || (checkpoint && !answer.trim())}
                        onClick={() =>
                          save.mutate(
                            {
                              key: session.key,
                              action: 'unit',
                              unitId: unit.id,
                              answer: checkpoint ? answer : undefined,
                            },
                            {
                              onSuccess: () => {
                                if (checkpoint) {
                                  store(draftKey, '');
                                  setAnswer('');
                                }
                              },
                            },
                          )
                        }
                      >
                        <Check />
                        {save.isPending
                          ? 'Saving…'
                          : done.length + 1 === session.unitCount
                            ? 'Xác nhận phần cuối và kết thúc'
                            : 'Xác nhận đã học phần này'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-muted">
                        {session.started
                          ? 'Chỉ xác nhận sau khi đã học và tự kiểm. Buổi này không ghi điểm tự động.'
                          : 'Bạn có thể xem hướng dẫn trước khi bắt đầu.'}
                      </p>
                      <Button
                        fullWidth
                        disabled={save.isPending}
                        onClick={() =>
                          save.mutate({
                            key: session.key,
                            action: session.started ? 'complete' : 'start',
                          })
                        }
                      >
                        {session.started ? <Check /> : <Play />}
                        {save.isPending
                          ? 'Saving…'
                          : session.started
                            ? 'Đã tự học xong'
                            : 'Start session'}
                      </Button>
                    </>
                  )}
                </Card>
              ) : (
                <Notice state="empty">Xem trước · Buổi đang học vẫn được giữ nguyên.</Notice>
              )}
              {save.isError && (
                <Notice state="error">Chưa lưu được. Hãy tải lại lộ trình và thử lại.</Notice>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
