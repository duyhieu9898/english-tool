import React from 'react';
import { cn } from '@/utils/cn';

interface QuizOptionProps {
  label: string;
  isSelected?: boolean;
  isCorrect?: boolean;
  showResult?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export const QuizOption: React.FC<QuizOptionProps> = ({
  label,
  isSelected,
  isCorrect,
  showResult,
  onClick,
  disabled,
  className = '',
}) => {
  const state = showResult && isCorrect
    ? 'border-positive bg-highlight text-positive'
    : isSelected
      ? 'border-accent bg-soft text-accent'
      : 'border-divider bg-surface text-ink enabled:hover:bg-soft';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || showResult}
      aria-pressed={!!isSelected}
      className={cn(
        'min-h-11 w-full rounded-control border px-4 py-2 text-left font-semibold transition-colors',
        state,
        className,
      )}
    >
      {label}
    </button>
  );
};
