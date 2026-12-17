import React from 'react';
import { cn } from '@/utils/cn';

interface ProgressBarProps {
  progress: number; // 0 to 100
  color?: 'blue' | 'green' | 'orange' | 'teal' | 'lime' | string;
  height?: 'sm' | 'md' | 'lg' | 'xl' | string;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = 'blue',
  height = 'md',
  label,
  showValue = false,
  className = '',
}) => {
  const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0;

  const heights: Record<string, string> = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-6',
  };

  const colors: Record<string, string> = {
    blue: 'bg-accent',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    teal: 'bg-teal-500',
    lime: 'bg-action',
  };

  const resolvedHeight = heights[height] || height;
  const resolvedColor = colors[color] || color;

  const containerClasses = cn('w-full', className);

  const barContainerClasses = cn(
    'relative bg-divider rounded-full overflow-hidden',
    resolvedHeight,
  );

  const barClasses = cn(
    'absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 ease-out',
    resolvedColor,
  );

  return (
    <div className={containerClasses}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5 text-sm font-semibold">
          {label && (
            <span data-testid="e2e-progress-label" className="text-ink">
              {label}
            </span>
          )}
          {showValue && <span className="text-ink">{Math.round(safeProgress)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuenow={safeProgress}
        className={barContainerClasses}
      >
        <div className={barClasses} style={{ width: `${safeProgress}%` }} />
      </div>
    </div>
  );
};
