import { ProgressBar } from '@/components/ui/ProgressBar';
import { Notice } from '@/components/ui/Notice';
import { load, store } from '../library/storage';
import { StudyBar, PracticeResult } from '@/components/layout/StudyBar';
import { libraryBack, skillList } from '@/libraryRoutes';
import { PracticeError } from '@/pages/library/PracticeError';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useListeningLesson } from '@/hooks/useApi';
import { useQuizFlow } from '@/hooks/useQuizFlow';
import { useTTS } from '@/hooks/useTTS';
import { normalizeText, diffWords } from './listening.utils';
import { PageDetail } from '@/components/layout/PageDetailContainer';
import { Volume2, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';

export const ListeningDetail: React.FC = () => {
  const { level, lessonId } = useParams<{ level: string; lessonId: string }>();

  const back = libraryBack(useLocation().state, skillList('listening', level));
  const { speak } = useTTS();

  const { isError, refetch, data: lesson, isLoading } = useListeningLesson(lessonId!);

  const [mode, setMode] = useState<'STUDY' | 'COMPLETED'>('STUDY');
  const [draft, setDraft] = useState<{ key: string; text: string } | null>(null);
  const [playbackRate, setPlaybackRate] = useState(0.9);
  const [attempts, setAttempts] = useState(0);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [wordResults, setWordResults] = useState<(boolean | null)[]>([]);
  const [extraWords, setExtraWords] = useState<string[]>([]);
  const [isChecked, setIsChecked] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const playbackRateRef = useRef(playbackRate);
  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  const onComplete = useCallback(() => setMode('COMPLETED'), []);

  const {
    currentQuestionIndex,
    isCorrect,
    nextQuestion: advanceQuestion,
    markCorrect,
    markIncorrect,
  } = useQuizFlow({
    totalQuestions: lesson?.questions?.length ?? 0,
    lessonId: lesson?.id ?? '',
    lessonSlug: lesson?.slug ?? '',
    lessonType: 'listening',
    onComplete,
  });

  const draftKey = 'dictation.' + lessonId + '.' + currentQuestionIndex;
  const userInput = draft?.key === draftKey ? draft.text : load<string>(draftKey, '');
  const setUserInput = useCallback(
    (text: string) => {
      store(draftKey, text);
      setDraft({ key: draftKey, text });
    },
    [draftKey],
  );
  const targetWords = React.useMemo(() => {
    return lesson?.questions?.[currentQuestionIndex]?.sentence.split(/\s+/) ?? [];
  }, [lesson, currentQuestionIndex]);

  const maskWord = (word: string) => {
    return word
      .split('')
      .map((char) => (/[a-zA-Z0-9]/.test(char) ? '*' : char))
      .join('');
  };

  const handlePlayAudio = useCallback(() => {
    if (lesson) {
      speak(lesson.questions[currentQuestionIndex].sentence, { rate: playbackRate });
    }
  }, [lesson, currentQuestionIndex, playbackRate, speak]);

  const nextQuestion = useCallback(() => {
    setUserInput('');
    setRevealedIndices([]);
    setWordResults([]);
    setExtraWords([]);
    setIsChecked(false);
    setAttempts(0);
    advanceQuestion();
  }, [advanceQuestion, setUserInput]);

  // Auto-play audio and focus input when moving to a new question
  useEffect(() => {
    if (mode !== 'STUDY' || !lesson?.questions?.[currentQuestionIndex]) return;
    const sentence = lesson.questions[currentQuestionIndex].sentence;
    const timer = setTimeout(() => {
      if (document.querySelector('dialog[open], [data-slot=dialog]')) return;
      speak(sentence, { rate: playbackRateRef.current });
      if (window.innerWidth >= 768) {
        textareaRef.current?.focus();
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [mode, lesson, currentQuestionIndex, speak]);

  // Auto-advance to the next question shortly after a correct answer
  useEffect(() => {
    if (isCorrect !== true) return;
    const timer = setTimeout(() => {
      if (!document.querySelector('dialog[open], [data-slot=dialog]')) nextQuestion();
    }, 700);
    return () => clearTimeout(timer);
  }, [isCorrect, nextQuestion]);

  const checkAnswer = useCallback(() => {
    if (!lesson) return;
    const currentQuestion = lesson.questions[currentQuestionIndex];
    const normalizedInput = normalizeText(userInput);
    const normalizedAnswer = normalizeText(currentQuestion.sentence);

    const inputWords = normalizedInput ? normalizedInput.split(/\s+/) : [];
    const { matched, extraWords: extra } = diffWords(targetWords, inputWords);

    setWordResults(matched);
    setExtraWords(extra);
    setIsChecked(true);

    if (normalizedInput === normalizedAnswer) {
      markCorrect();
      setAttempts(0);
    } else {
      markIncorrect();
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
    }
  }, [lesson, currentQuestionIndex, userInput, attempts, markCorrect, markIncorrect, targetWords]);

  const toggleWordReveal = (index: number) => {
    setRevealedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open], [data-slot=dialog]')) return;
      // Ctrl + Space or Alt + Space to Replay
      if ((e.ctrlKey || e.altKey) && e.code === 'Space') {
        e.preventDefault();
        handlePlayAudio();
      }
      // Alt + H to toggle hint (reveal all)
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setRevealedIndices((prev) =>
          prev.length === targetWords.length ? [] : targetWords.map((_, i) => i),
        );
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handlePlayAudio, targetWords]);

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isCorrect === true) {
        nextQuestion();
      } else if (userInput.trim()) {
        checkAnswer();
      }
    }
  };
  if (isError) return <PracticeError back={back} retry={() => void refetch()} />;
  if (isLoading || !lesson) {
    return (
      <PageDetail className="mx-auto w-full max-w-4xl">
        <Notice state="loading">Loading activity…</Notice>
      </PageDetail>
    );
  }

  if (!lesson.questions?.length) {
    return (
      <PageDetail className="mx-auto w-full max-w-4xl">
        <StudyBar back={back} title={lesson.title} />
        <Notice state="empty">This activity has no dictation questions.</Notice>
      </PageDetail>
    );
  }

  return (
    <PageDetail className="max-w-4xl w-full mx-auto">
      <StudyBar
        rest={mode !== 'COMPLETED'}
        back={back}
        title={lesson.title}
        progress={
          mode === 'STUDY' ? (
            <span data-testid="e2e-progress-label" data-current-stage={currentQuestionIndex + 1}>
              Dictation · {currentQuestionIndex + 1}/{lesson.questions.length}
            </span>
          ) : (
            'Completed'
          )
        }
      />
      {/* Content */}
      <div className="flex-1 flex flex-col justify-center max-w-2xl w-full mx-auto relative z-10">
        {mode === 'STUDY' && (
          <div className="space-y-8">
            <ProgressBar progress={(currentQuestionIndex / lesson.questions.length) * 100} />

            {/* Dictation Card */}
            <div className="space-y-4 md:space-y-8">
              <div className="flex flex-col items-center gap-4 md:gap-6">
                <h2 className="text-2xl font-bold uppercase text-center text-ink italic">
                  Listen and type
                </h2>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    type="button"
                    aria-label="Play sentence"
                    className="size-12 shrink-0 rounded-full p-0"
                    onClick={handlePlayAudio}
                  >
                    <Volume2 className="size-6" />
                  </Button>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest opacity-50">
                      Speed
                    </span>
                    <div className="flex gap-2">
                      {[0.75, 0.9, 1.1].map((rate) => (
                        <Button
                          key={rate}
                          type="button"
                          size="sm"
                          variant={playbackRate === rate ? 'secondary' : 'ghost'}
                          aria-pressed={playbackRate === rate}
                          onClick={() => setPlaybackRate(rate)}
                        >
                          {rate === 0.9 ? 'Normal' : rate < 0.9 ? 'Slow' : 'Fast'}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-40">
                    Tap a word to reveal it
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 p-3 bg-soft border-2 border-divider rounded-panel min-h-[60px]">
                  {targetWords.map((word, index) => {
                    const isRevealed = revealedIndices.includes(index);
                    const isCorrectWord = wordResults[index] === true;
                    const isWrongWord = isChecked && wordResults[index] === false;

                    const badgeClass = isCorrectWord
                      ? 'border-positive bg-highlight text-positive'
                      : isWrongWord
                        ? 'border-danger text-danger'
                        : '';

                    return (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-pressed={isRevealed || isCorrectWord}
                        key={index}
                        data-testid="e2e-listening-word-badge"
                        data-status={isCorrectWord ? 'success' : isWrongWord ? 'error' : 'idle'}
                        onClick={() => toggleWordReveal(index)}
                        className={`min-w-10 px-2 font-mono ${badgeClass}`}
                      >
                        {isRevealed || isCorrectWord ? word : maskWord(word)}
                      </Button>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center px-1">
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-40">
                    Your answer
                  </div>
                </div>

                <Textarea
                  ref={textareaRef}
                  variant="compact"
                  placeholder="Type the sentence you hear"
                  data-testid="e2e-listening-input"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  disabled={isCorrect === true}
                  autoFocus={typeof window !== 'undefined' && window.innerWidth >= 768}
                  autoCapitalize="none"
                  enterKeyHint="go"
                  rows={2}
                />
                {isChecked && isCorrect === false && extraWords.length > 0 && (
                  <p className="text-xs font-bold text-red-600 dark:text-red-400 px-1">
                    Extra words{' '}
                    {extraWords.map((w, i) => (
                      <span key={i} className="underline decoration-2 mx-0.5">
                        {w}
                      </span>
                    ))}
                  </p>
                )}
              </div>

              <div className="flex">
                {isCorrect === true ? (
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={nextQuestion}
                    data-testid="e2e-continue-btn"
                  >
                    Continue <ChevronRight className="w-6 h-6 stroke-3 ml-2" />
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={!userInput.trim()}
                    onClick={checkAnswer}

                    data-testid="e2e-listening-check-btn"
                  >
                    Check <Check className="w-6 h-6 stroke-3 ml-2" />
                  </Button>
                )}
              </div>

              {/* Shortcut Hint */}
              <div className="hidden md:flex mt-4 justify-center gap-6 text-[10px] font-bold uppercase tracking-widest text-muted">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 border border-gray-300 rounded bg-gray-100 text-gray-600">
                    Enter
                  </kbd>{' '}
                  {isCorrect === true ? 'Continue' : 'Check'}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 border border-gray-300 rounded bg-gray-100 text-gray-600">
                    Ctrl+Space
                  </kbd>{' '}
                  to replay
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 border border-gray-300 rounded bg-gray-100 text-gray-600">
                    Alt+H
                  </kbd>{' '}
                  hint
                </span>
              </div>
            </div>
          </div>
        )}

        {mode === 'COMPLETED' && (
          <PracticeResult back={back}>You transcribed {lesson.questions.length} sentences.</PracticeResult>
        )}
      </div>
    </PageDetail>
  );
};
