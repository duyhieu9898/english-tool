import { load, store } from '@/pages/library/storage';
import React, { useState, useEffect, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { VocabWord } from '../../types';
import { useTTS } from '../../hooks/useTTS';
import { useKeyboard } from '../../hooks/useKeyboard';
import { sounds } from '../../services/sounds';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { LessonMeaning } from '../vocabulary/LessonMeaning';
import { AnswerInput } from '../common/AnswerInput';
interface BatchReviewProps {
  words: VocabWord[];
  onComplete: () => void;
  onWordCorrect?: () => void;
  lessonId?: string;
  soundEnabled?: boolean;
}

export const BatchReview: React.FC<BatchReviewProps> = ({
  words,
  onComplete,
  onWordCorrect,
  lessonId,
  soundEnabled = true,
}) => {
  const draftKey = 'vocab.practice.' + lessonId;
  const signature = JSON.stringify(words.map((w) => w.term));
  const [draft] = useState(() => {
    if (!lessonId) return null;
    const saved = load<{
      signature: string;
      terms: string[];
      currentIndex: number;
      inputValue: string;
      showError: boolean;
    } | null>(draftKey, null);
    if (!saved || saved.signature !== signature || !Array.isArray(saved.terms)) return null;
    const queue = saved.terms.map((t) => words.find((w) => w.term === t));
    if (queue.every((w) => !!w) && queue[saved.currentIndex]) return { ...saved, queue };
    return null;
  });
  const [queue, setQueue] = useState<VocabWord[]>(
    () => draft?.queue ?? [...words].sort(() => Math.random() - 0.5),
  );
  const [currentIndex, setCurrentIndex] = useState(draft?.currentIndex ?? 0);
  const [inputValue, setInputValue] = useState(draft?.inputValue ?? '');
  const [showError, setShowError] = useState(draft?.showError ?? false);
  useEffect(() => {
    if (lessonId)
      store(draftKey, {
        signature,
        terms: queue.map((w) => w.term),
        currentIndex,
        inputValue,
        showError,
      });
  }, [lessonId, draftKey, signature, queue, currentIndex, inputValue, showError]);

  const inputRef = useRef<HTMLInputElement>(null);
  const { speak } = useTTS();

  const currentWord = queue[currentIndex];

  useEffect(() => {
    // Focus whenever the index or error state changes, adding a small timeout to account for framer-motion mount
    const timer = setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [currentIndex, showError]);

  const handleSubmit = () => {
    if (!currentWord || showError) return;

    const isCorrect = inputValue.trim().toLowerCase() === currentWord.term.toLowerCase();

    if (isCorrect) {
      if (soundEnabled) sounds.correct();
      setInputValue('');
      onWordCorrect?.();
      if (currentIndex < queue.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onComplete();
      }
    } else {
      if (soundEnabled) sounds.incorrect();
      setShowError(true);
      speak(currentWord.term);

      // Always add back to queue so user eventually gets it right
      setQueue((prev) => [...prev, currentWord]);
    }
  };

  useKeyboard({
    Enter: (e) => {
      e.preventDefault();
      if (showError) handleNextAfterError();
      else handleSubmit();
    },
  });

  const handleNextAfterError = () => {
    setShowError(false);
    setInputValue('');
    onWordCorrect?.();
    if (currentIndex < queue.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  if (!currentWord) return null;

  return (
    <div className="w-full max-w-md mx-auto relative flex flex-col items-center justify-center p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentIndex}-${showError ? 'error' : 'ask'}`}
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full flex md:min-h-[300px] flex-col items-center justify-center text-center relative"
        >
          <div className="text-muted font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 mb-6">
            <Sparkles className="w-4 h-4" /> Type the English word
          </div>

          <div className="mb-6">
            {lessonId ? (
              <LessonMeaning term={currentWord.term} lessonId={lessonId} />
            ) : (
              <>
                <h2 className="text-2xl md:text-3xl font-black text-ink leading-tight capitalize">
                  {currentWord.meaning || 'Mystery Word'}
                </h2>
                <span className="text-accent font-bold uppercase tracking-wider mb-10">
                  {currentWord.modifiers || 'noun'}
                </span>
              </>
            )}
          </div>

          {showError ? (
            <div className="w-full animate-shake flex flex-col items-center">
              <div
                data-testid="e2e-feedback-status"
                className="text-danger font-black text-2xl uppercase tracking-wide mb-2"
              >
                Needs review
              </div>
              <div className="text-4xl md:text-5xl font-black text-ink lowercase mb-8">
                {currentWord.term}
              </div>
              <Button
                data-testid="e2e-feedback-action-btn"
                variant="black"
                size="md"
                fullWidth
                onClick={handleNextAfterError}
              >
                Got it <ArrowRight className="w-6 h-6 stroke-3 ml-2" />
              </Button>
              <div className="text-xs font-bold text-muted mt-4 uppercase">
                Nhấn Enter để tiếp tục
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center">
              <AnswerInput
                ref={inputRef}
                data-testid="e2e-review-input"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type the word"
                aria-label="English word"
                size="md"
                className="mb-4 max-w-sm"
              />
              <Button fullWidth disabled={!inputValue.trim()} onClick={handleSubmit}>
                Check
              </Button>
            </div>
          )}

          {/* Progress indicator */}
          <div className="absolute -bottom-8 left-0 right-0 text-center text-sm font-black text-gray-400 dark:text-gray-600 tracking-widest leading-none">
            {currentIndex + 1} / {queue.length}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
