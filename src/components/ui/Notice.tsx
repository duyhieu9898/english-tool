import { CheckCheck, CircleAlert, LoaderCircle, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

const states = {
  loading: [LoaderCircle, 'text-muted bg-canvas'],
  empty: [Info, 'text-accent bg-soft'],
  success: [CheckCheck, 'border-2 border-positive/30 bg-highlight font-semibold text-positive'],
  error: [CircleAlert, 'text-danger bg-red-50 dark:bg-red-950'],
} as const;
export function Notice({
  state,
  children,
  onRetry,
}: {
  state: keyof typeof states;
  children: ReactNode;
  onRetry?: () => void;
}) {
  const [Icon, style] = states[state];
  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-center gap-3 rounded-control p-4', style)}
    >
      <Icon aria-hidden className={state === 'loading' ? 'animate-spin' : ''} />
      <span className="min-w-32 flex-1">{children}</span>
      {state === 'error' && onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
