import { ArrowRight, Bookmark, CalendarDays, Layers, Shuffle } from 'lucide-react';
import { EstimatedDuration } from '@/components/ui/EstimatedDuration';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCurriculum } from '@/hooks/useCurriculum';
import { useWordProgressAll } from '@/hooks/useApi';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { reviewUrl } from '@/navigation';
import { dateKey, phrases, store } from '../library/storage';
import { dueWords, resumeRound } from './rounds';

const link =
  'inline-flex min-h-11 items-center rounded-control bg-soft px-4 py-2 font-bold text-accent';
export function DailyReview() {
  const course = useCurriculum();
  const words = useWordProgressAll();
  const due = dueWords(words.data ?? [], dateKey());
  const scheduled = [...(course.data?.reviews ?? [])].sort((a, b) => a.due.localeCompare(b.due));
  const ready = scheduled.filter((r) => r.available && !r.result);
  const later = scheduled.filter((r) => !r.available && !r.result);
  const done = scheduled.filter((r) => r.result);
  const savedWords = resumeRound(false);
  const [saved, setSaved] = useState(phrases);
  const [failed, setFailed] = useState(false);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">
      <h1 className="mb-5 text-heading font-bold tracking-tight">Review</h1>
      <section
        aria-labelledby="vocabulary-review"
        className="rounded-panel bg-navy p-5 text-white sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-control bg-white/10 text-action">
              <Layers size={22} aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="vocabulary-review" className="text-2xl font-bold">
                Vocabulary review
              </h2>
              {savedWords ? (
                <p className="mt-1 text-sm text-white/80">
                  {savedWords.results.length} of {savedWords.queue.length} words answered
                </p>
              ) : (
                words.data && (
                  <p className="mt-1 text-sm text-white/80">
                    {due.length === 1
                      ? '1 word due today'
                      : due.length
                        ? due.length + ' words due today'
                        : 'No words due today'}
                  </p>
                )
              )}
            </div>
          </div>
          {savedWords ? (
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-control bg-action px-4 text-sm font-bold text-navy hover:brightness-95"
              to="/review/words"
            >
              Resume review <ArrowRight size={17} aria-hidden />
            </Link>
          ) : words.isError ? (
            <Notice state="error" onRetry={() => void words.refetch()}>
              Could not load vocabulary.
            </Notice>
          ) : words.isPending ? (
            <p role="status" className="text-sm text-white/80">
              Loading vocabulary…
            </p>
          ) : (
            !!due.length && (
              <div className="flex flex-wrap items-center gap-2">
                {[5, 10, due.length]
                  .filter((n, i, a) => n > 0 && n <= due.length && a.indexOf(n) === i)
                  .map((n, i) => (
                    <Link
                      key={n}
                      className={`inline-flex min-h-11 flex-wrap items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold ${i === 0 ? 'bg-action text-navy hover:brightness-95' : 'bg-white/10 text-white hover:bg-white/20'}`}
                      to={'/review/words?count=' + n}
                    >
                      <span>Review {n} words</span>
                      <EstimatedDuration minutes={Math.ceil(n * 0.3)} />
                    </Link>
                  ))}
              </div>
            )
          )}
        </div>
      </section>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="chapter-review" className="min-w-0">
          <Card className="space-y-4 border-2 border-divider">
            <h2 id="chapter-review" className="flex items-center gap-3 text-xl font-bold">
              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-highlight text-positive">
                <CalendarDays size={18} aria-hidden />
              </span>
              Chapter review
            </h2>
            {course.isError ? (
              <Notice state="error" onRetry={() => void course.refetch()}>
                Could not load the review schedule.
              </Notice>
            ) : !course.data ? (
              <Notice state="loading">Loading your reviews…</Notice>
            ) : (
              <>
                {ready.map((r) => (
                  <Link
                    className="block rounded-control bg-highlight p-4 font-bold text-positive"
                    key={r.sessionKey + '-' + r.offset}
                    to={reviewUrl(r.sessionKey ?? 'A1.1.s3', r.offset)}
                  >
                    {r.title} · +{r.offset} days →
                    <span className="mt-1 flex flex-wrap items-center gap-2 font-normal">
                      <span>Due {r.due.split('-').reverse().join('/')}</span>
                      <EstimatedDuration minutes={10} />
                    </span>
                  </Link>
                ))}
                {!ready.length && (
                  <p>
                    {scheduled.length
                      ? 'No chapter reviews due today.'
                      : 'Finish session 6 of A1.1 to unlock your first review.'}
                  </p>
                )}
                {!!later.length && (
                  <details>
                    <summary className="cursor-pointer py-2 font-semibold text-accent">
                      Upcoming · {later.length} reviews
                    </summary>
                    {later.map((r) => (
                      <p className="py-2" key={r.sessionKey + '-' + r.offset}>
                        {r.due.split('-').reverse().join('/')} · {r.title} · +{r.offset} days
                      </p>
                    ))}
                  </details>
                )}
                {!!done.length && (
                  <details>
                    <summary className="cursor-pointer py-2 font-semibold text-accent">
                      Reviewed · {done.length} reviews
                    </summary>
                    {done.map((r) => (
                      <Link
                        className="block py-3"
                        key={r.sessionKey + '-' + r.offset}
                        to={reviewUrl(r.sessionKey ?? 'A1.1.s3', r.offset)}
                      >
                        {r.title} · +{r.offset} days →
                      </Link>
                    ))}
                  </details>
                )}
                <Link to="/curriculum" className="block font-semibold text-accent">
                  View curriculum →
                </Link>
              </>
            )}
          </Card>
        </section>
        <section aria-labelledby="independent-practice">
          <Card className="divide-y divide-divider border-2 border-divider">
            <h2 id="independent-practice" className="pb-3 text-xl font-bold">
              Independent practice
            </h2>
            <div className="space-y-2 py-4">
              <h3 className="flex items-center gap-3 font-bold">
                <span className="grid size-9 shrink-0 place-items-center rounded-control bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200">
                  <Shuffle size={19} aria-hidden />
                </span>
                Mixed review
              </h3>
              <p className="text-muted">
                Practice up to 20 learned words outside your scheduled reviews.
              </p>
              <Link className={link} to="/review/words?mode=general">
                {resumeRound(true) ? 'Resume review' : 'Mixed review'} →
              </Link>
            </div>
            <div className="space-y-2 pt-4">
              <h3 className="flex items-center gap-3 font-bold">
                <span className="grid size-9 shrink-0 place-items-center rounded-control bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200">
                  <Bookmark size={19} aria-hidden />
                </span>
                Saved phrases ({saved.length})
              </h3>
              {saved.length ? (
                <>
                  <Link className={link + ' flex-wrap gap-2'} to="/review/phrases">
                    <span>Review saved phrases</span>
                    <EstimatedDuration minutes={Math.ceil(saved.length * 0.3)} />
                  </Link>
                  <details>
                    <summary className="cursor-pointer py-2 font-semibold text-accent">
                      Manage saved phrases
                    </summary>
                    {saved.map((p) => (
                      <div key={p.text} className="border-t border-divider py-3 break-words">
                        <strong>{p.text}</strong> · {p.meaning}
                        <p className="text-muted">{p.source}</p>
                        <button
                          className="min-h-11 text-danger"
                          onClick={() => {
                            const next = saved.filter((x) => x !== p);
                            if (store('phrases', next)) setSaved(next);
                            else setFailed(true);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </details>
                  {failed && <Notice state="error">Could not remove the phrase.</Notice>}
                </>
              ) : (
                <Link className="block text-accent" to="/library">
                  Save a phrase while listening or reading →
                </Link>
              )}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
