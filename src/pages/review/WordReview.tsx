import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, Volume2 } from 'lucide-react';
import {
  useFinishSessionMutation,
  useLessonProgressAll,
  useLessons,
  useWordProgressAll,
} from '@/hooks/useApi';
import { useTTS } from '@/hooks/useTTS';
import { LessonMeaning } from '@/components/vocabulary/LessonMeaning';
import { StudyBar } from '@/components/layout/StudyBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { Input } from '@/components/ui/Field';
import { dateKey, store } from '../library/storage';
import { dueWords, generalWords, resumeRound, roundKey, type Round, type WordItem } from './rounds';

const back = { url: '/review', label: 'Back to Review' };
const title = (general: boolean) => (general ? 'Mixed review' : 'Words due');

export default function WordReview() {
  const [params] = useSearchParams();
  const general = params.get('mode') === 'general';
  const size = Number(params.get('count'));
  const fromHome = useLocation().state?.origin === 'today';
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <OpenRound
        key={params.toString()}
        general={general}
        count={size === 5 || size === 10 ? size : 0}
        fromHome={fromHome}
      />
    </div>
  );
}
type Options = { general: boolean; count: number; fromHome: boolean };
function OpenRound(options: Options) {
  const [saved] = useState(() => resumeRound(options.general));
  if (saved) return <WordRound {...options} initial={saved} />;
  return options.general ? <General {...options} /> : <Due {...options} />;
}
function Due(options: Options) {
  const words = useWordProgressAll();
  if (!words.data)
    return <Waiting general={false} error={words.isError} retry={() => void words.refetch()} />;
  const due = dueWords(words.data, dateKey());
  return <Start {...options} queue={due.slice(0, options.count || due.length)} />;
}
function General(options: Options) {
  const progress = useLessonProgressAll(),
    lessons = useLessons(),
    words = useWordProgressAll();
  if (!progress.data || !lessons.data || !words.data)
    return (
      <Waiting
        general
        error={progress.isError || lessons.isError || words.isError}
        retry={() => {
          void progress.refetch();
          void lessons.refetch();
          void words.refetch();
        }}
      />
    );
  return <Start {...options} queue={generalWords(lessons.data, progress.data, words.data)} />;
}
function Waiting({
  general,
  error,
  retry,
}: {
  general: boolean;
  error: boolean;
  retry: () => void;
}) {
  return (
    <>
      <StudyBar title={title(general)} back={back} hideLookup hideBack />
      {error ? (
        <Notice state="error" onRetry={retry}>
          Không tải được bộ từ.
        </Notice>
      ) : (
        <Notice state="loading">Đang mở lượt ôn…</Notice>
      )}
    </>
  );
}
function Start({ queue, ...options }: Options & { queue: WordItem[] }) {
  const [initial] = useState<Round>(() => ({
    day: dateKey(),
    queue: queue.map(({ term, lessonId }) => ({ term, lessonId })),
    results: [],
    answer: '',
    feedback: false,
  }));
  return <WordRound {...options} initial={initial} />;
}
function WordRound({ initial, general, fromHome }: Options & { initial: Round }) {
  const [round, setRound] = useState(initial);
  const { queue, results, answer, feedback } = round;
  const index = results.length - Number(feedback);
  const word = queue[index];
  const result = results[index];
  const mutation = useFinishSessionMutation();
  const busy = useRef(false);
  const { speak } = useTTS();
  const key = roundKey(general);
  const [temporary, setTemporary] = useState(false);
  const exit = fromHome ? { label: 'Back to Today', url: '/' } : back;
  useEffect(() => {
    if (initial.queue.length && !store(key, initial)) setTemporary(true);
  }, [initial, key]);
  function update(next: Round) {
    next.day = dateKey();
    if (!store(key, next.results.length === queue.length && !next.feedback ? null : next))
      setTemporary(true);
    setRound(next);
  }
  async function submit(ok: boolean) {
    if (busy.current || feedback || !word) return;
    busy.current = true;
    try {
      await mutation.mutateAsync({
        clientDate: dateKey(),
        reviews: [{ ...word, isCorrect: ok, isGeneralReview: general }],
      });
      update({ ...round, feedback: true, results: [...results, ok] });
    } catch {
      /* keep the answer available for retry */
    } finally {
      busy.current = false;
    }
  }
  return (
    <>
      <StudyBar
        hideLookup
        hideBack
        back={exit}
        title={title(general)}
        pending={mutation.isPending}
        progress={
          word ? (
            <span data-testid="e2e-progress-label">
              Word {index + 1}/{queue.length}
            </span>
          ) : undefined
        }
      />
      <Card
        padding="lg"
        className="mx-auto w-full max-w-2xl space-y-5"
        data-study-clock={word ? (general ? 'review:general' : 'review:words') : undefined}
      >
        {temporary && (
          <Notice state="error">Thiết bị không lưu được lượt dở khi đóng trang.</Notice>
        )}
        {!queue.length ? (
          <>
            <h1 className="text-xl font-bold">
              {general ? 'No words available for mixed review' : 'No words due'}
            </h1>
            <Link className="block font-bold text-accent" to="/library?tab=vocab">
              Mở bộ từ →
            </Link>
          </>
        ) : word ? (
          <>
            <LessonMeaning term={word.term} lessonId={word.lessonId} />
            {!feedback ? (
              <form
                className="mx-auto w-full max-w-md space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (answer.trim())
                    void submit(answer.trim().toLowerCase() === word.term.trim().toLowerCase());
                }}
              >
                <label htmlFor="review-answer" className="block text-sm font-semibold text-ink">
                  English word
                </label>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <Input
                    key={index}
                    id="review-answer"
                    autoFocus
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="go"
                    className="min-w-0 bg-surface"
                    placeholder="Type your answer"
                    value={answer}
                    disabled={mutation.isPending}
                    onChange={(e) => update({ ...round, answer: e.target.value })}
                  />
                  <Button type="submit" disabled={mutation.isPending || !answer.trim()}>
                    Check
                    <ArrowRight size={16} aria-hidden className="hidden sm:block" />
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  className="px-0 text-muted hover:bg-transparent hover:text-accent hover:underline"
                  disabled={mutation.isPending}
                  onClick={() => void submit(false)}
                >
                  I don’t remember
                </Button>
                {mutation.isError && <Notice state="error">Could not save. Try again.</Notice>}
              </form>
            ) : (
              <>
                <p role="status" className="text-xl font-bold">
                  {result ? 'Correct' : 'Needs review'} · {word.term}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="ghost" onClick={() => speak(word.term)}>
                    <Volume2 size={18} aria-hidden />
                    Hear the word
                  </Button>
                  <Button
                    autoFocus
                    onClick={() => update({ ...round, answer: '', feedback: false })}
                  >
                    {index + 1 === queue.length ? 'View results' : 'Next word'}
                  </Button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">
              Đúng {results.filter(Boolean).length}/{queue.length} từ
            </h1>
            {queue.some((_, i) => !results[i]) && (
              <p>
                Cần ôn thêm ·{' '}
                {queue
                  .filter((_, i) => !results[i])
                  .map((w) => w.term)
                  .join(', ')}
              </p>
            )}
          </>
        )}
      </Card>
    </>
  );
}
