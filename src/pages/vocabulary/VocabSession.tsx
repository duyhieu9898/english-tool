import { Notice } from '@/components/ui/Notice';
import { store } from '../library/storage';
import { StudyBar, PracticeResult } from '@/components/layout/StudyBar';
import { libraryBack, skillList } from '@/libraryRoutes';
import { PracticeError } from '@/pages/library/PracticeError';
import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  useLesson,
  useSessionProgress,
  useSaveSessionProgressMutation,
  useFinishVocabSessionMutation,
} from '@/hooks/useApi';
import type { VocabWord } from '@/types';
import { FlashCard } from '@/components/flashcard/FlashCard';
import { BatchReview } from '@/components/flashcard/BatchReview';

import { PageDetail } from '@/components/layout/PageDetailContainer';

import { ProgressBar } from '@/components/ui/ProgressBar';
import { log } from '@/services/activityLogger';

type SessionState = 'LOADING' | 'FLASHCARDS' | 'REVIEW' | 'COMPLETED';

export const VocabSession: React.FC = () => {
  const { level, lessonId } = useParams<{ level: string; lessonId: string }>();

  const back = libraryBack(useLocation().state, skillList('vocabulary', level));

  const {
    data: lesson,
    isSuccess: lessonLoaded,
    error: lessonError,
    refetch,
  } = useLesson(lessonId || '', { consolidate: true });
  const {
    data: sessionProgress,
    isSuccess: progressLoaded,
    isError: progressError,
    refetch: reloadProgress,
  } = useSessionProgress(lessonId || '');

  const saveProgress = useSaveSessionProgressMutation();
  const finishMutation = useFinishVocabSessionMutation();

  const [sessionState, setSessionState] = useState<SessionState>('LOADING');
  const [isPending, startTransition] = useTransition();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);
  const initialIndexRef = useRef<number | null>(null);
  const [continueQueue, setContinueQueue] = useState<VocabWord[]>([]);
  // Ref mirrors continueQueue so finishSession always gets a non-stale snapshot
  const continueQueueRef = React.useRef<VocabWord[]>([]);

  // ── Initial load ──────────────────────────────────────────────────────────
  // fetchLesson / fetchSessionProgress are stable references from useQueryClient — safe to omit
  useEffect(() => {
    if (sessionState !== 'LOADING') return;

    if (lessonLoaded && progressLoaded && lesson) {
      // 1. Log lesson loaded
      log({
        fn: 'lesson:loaded',
        lesson: lessonId,
        detail: `words=${lesson.words.length}`,
      });

      // 2. Terminate if lesson is empty
      if (lesson.words.length === 0) {
        setSessionState('COMPLETED');
        return;
      }

      if (sessionProgress) {
        log({
          fn: 'session:resume',
          lesson: lessonId,
          detail: `fromIndex=${sessionProgress.currentIndex}`,
        });
        let resumeIndex = Math.min(sessionProgress.currentIndex, lesson.words.length - 1);

        let restoredCount = 0;
        // Restore queues
        if (sessionProgress.continueQueueTerms) {
          const toReview = lesson.words.filter((w) =>
            sessionProgress.continueQueueTerms?.includes(w.term),
          );
          continueQueueRef.current = toReview;
          setContinueQueue(toReview);
          restoredCount += toReview.length;
        }
        if (sessionProgress.rememberedTerms) {
          const mastered = lesson.words.filter((w) =>
            sessionProgress.rememberedTerms?.includes(w.term),
          );
          rememberedWordsRef.current = mastered;
          setMasteredCount(mastered.length);
          restoredCount += mastered.length;
        }

        // Fix for legacy sessions without saved queues:
        // If we don't have the queue data for the cards we supposedly answered,
        // we must rollback the index to match what we actually have, to prevent skipping words.
        if (restoredCount < resumeIndex) {
          log({
            fn: 'session:legacy_fix',
            detail: `Resetting index from ${resumeIndex} to ${restoredCount}`,
          });
          resumeIndex = restoredCount;
        }

        setCurrentIndex(resumeIndex);
        initialIndexRef.current = resumeIndex;

        if (restoredCount === lesson.words.length && lesson.words.length > 0) {
          setSessionState('REVIEW');
        } else {
          setSessionState('FLASHCARDS');
        }
      } else {
        log({ fn: 'session:new', lesson: lessonId });
        setCurrentIndex(0);
        initialIndexRef.current = 0;
        setSessionState('FLASHCARDS');
      }
    }
  }, [lessonLoaded, progressLoaded, lesson, sessionProgress, lessonId, sessionState]);

  // ── Auto-save checkpoint whenever currentIndex advances ───────────────────
  useEffect(() => {
    if (!lessonId || initialIndexRef.current === null) return;

    // Only save if we advanced in FLASHCARDS, or we just reached REVIEW phase
    const isAdvancing = sessionState === 'FLASHCARDS' && currentIndex > initialIndexRef.current;
    const isReview = sessionState === 'REVIEW';

    if (!isAdvancing && !isReview) {
      return;
    }

    saveProgress.mutate({
      id: lessonId,
      currentIndex,
      lastUpdated: new Date().toISOString(),
      continueQueueTerms: continueQueueRef.current.map((w) => w.term),
      rememberedTerms: rememberedWordsRef.current.map((w) => w.term),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- saveProgress.mutate is stable (useMutation)
  }, [currentIndex, sessionState, lessonId]);

  const rememberedWordsRef = useRef<VocabWord[]>([]);

  // ── Flashcard navigation ───────────────────────────────────────────────────
  const handleKnown = () => {
    const word = lesson?.words[currentIndex];
    if (word) {
      rememberedWordsRef.current.push(word);
      setMasteredCount((prev) => prev + 1);
      log({ fn: 'handleKnown', lesson: lessonId, detail: word.term });
    }
    advanceFlashcard();
  };

  const handleContinue = () => {
    log({ fn: 'handleContinue', lesson: lessonId, detail: lesson?.words[currentIndex]?.term });
    if (lesson) {
      const updated = [...continueQueueRef.current, lesson.words[currentIndex]];
      continueQueueRef.current = updated;
      setContinueQueue(updated);
    }
    advanceFlashcard();
  };

  const advanceFlashcard = () => {
    if (!lesson) return;
    if (currentIndex < lesson.words.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      log({
        fn: 'advanceFlashcard:end',
        lesson: lessonId,
        detail: `queue=${continueQueueRef.current.length}`,
      });
      if (continueQueueRef.current.length > 0) {
        startTransition(() => {
          setSessionState('REVIEW');
        });
      } else if (!finishMutation.isPending) {
        finishSession();
      }
    }
  };

  // ── Finish session ─────────────────────────────────────────────────────────
  const finishSession = async () => {
    if (!lessonId || !lesson) return;

    log({
      fn: 'finishSession:start',
      lesson: lessonId,
      data: {
        continue: continueQueueRef.current.length,
        remembered: rememberedWordsRef.current.length,
      },
    });

    try {
      const result = await finishMutation.mutateAsync({
        lessonId,
        wordsToSave: continueQueueRef.current,
        rememberedWords: rememberedWordsRef.current,
      });

      log({ fn: 'finishSession:done', lesson: lessonId, data: result });

      store('vocab.practice.' + lessonId, null);
      setSessionState('COMPLETED');
      confetti({
        particleCount: 200,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#000000', '#bef264', '#fde047', '#f87171'],
      });
    } catch (e) {
      log({ fn: 'finishSession:error', lesson: lessonId, detail: String(e) });
      console.error('Error saving progress', e);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (lessonError || progressError)
    return (
      <PracticeError back={back} retry={() => void (lessonError ? refetch() : reloadProgress())} />
    );
  if (sessionState === 'LOADING') {
    return (
      <PageDetail className="mx-auto w-full max-w-4xl">
        <Notice state="loading">Loading activity…</Notice>
      </PageDetail>
    );
  }

  if (lesson && !lesson.words.length) {
    return (
      <PageDetail className="mx-auto w-full max-w-4xl">
        <StudyBar back={back} title={lesson.name} />
        <Notice state="empty">This word set has no words.</Notice>
      </PageDetail>
    );
  }

  return (
    <PageDetail className="flex flex-col justify-between gap-4 max-w-4xl w-full mx-auto">
      <StudyBar
        rest={sessionState !== 'COMPLETED'}
        back={back}
        title={lesson?.name ?? 'Word sets'}
        progress={
          <span
            data-testid="e2e-progress-label"
            data-state={sessionState.toLowerCase()}
            data-current-stage={currentIndex + 1}
          >
            {sessionState === 'FLASHCARDS'
              ? 'Word ' + (currentIndex + 1) + '/' + lesson?.words.length
              : sessionState === 'REVIEW'
                ? 'Practice again · ' + continueQueue.length + ' words'
                : 'Completed'}
          </span>
        }
      />
      <div>
        {lesson && (
          <ProgressBar
            progress={
              (((sessionState === 'REVIEW' || sessionState === 'COMPLETED'
                ? lesson.words.length
                : currentIndex) +
                masteredCount) /
                (lesson.words.length * 2)) *
              100
            }
            color="lime"
            height="xl"
          />
        )}
      </div>

      {/* Content */}
      <div
        className={`flex-1 flex flex-col justify-center max-w-lg md:max-w-2xl w-full mx-auto relative z-10 transition-opacity duration-200 ${isPending ? 'opacity-50 pointer-events-none' : ''}`}
      >
        {sessionState === 'FLASHCARDS' && lesson && (
          <div className="space-y-8">
            <FlashCard
              word={lesson.words[currentIndex]}
              onContinue={handleContinue}
              onKnown={handleKnown}
            />
          </div>
        )}

        {sessionState === 'REVIEW' && (
          <div className="rounded-panel bg-surface p-5 sm:p-8">
            <BatchReview
              words={continueQueue}
              onComplete={finishSession}
              onWordCorrect={() => {
                setMasteredCount((prev) => prev + 1);
                // We don't remove from continueQueue here, BatchReview handles its own queue
                // But we can update the display count if we want, or just wait for finishSession
              }}
              lessonId={lessonId}
            />
          </div>
        )}

        {sessionState === 'COMPLETED' && (
          <PracticeResult back={back}>
            Words seen: {lesson?.words.length}. Words practiced again: {continueQueue.length}.
          </PracticeResult>
        )}
      </div>
    </PageDetail>
  );
};
