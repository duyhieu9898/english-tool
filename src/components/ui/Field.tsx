import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

type FieldOptions = { error?: boolean; variant?: 'default' | 'compact' };
function fieldStyles({ error, variant }: FieldOptions) {
  return cn(
    'block w-full rounded-control border-2 border-muted bg-canvas text-base text-ink placeholder:text-muted disabled:cursor-not-allowed disabled:bg-divider',
    variant === 'compact' ? 'min-h-10 pointer-coarse:min-h-11 px-3 py-1.5' : 'min-h-11 px-3 py-2',
    error && 'border-danger',
  );
}
export function Input({
  error,
  variant,
  className,
  ...props
}: ComponentProps<'input'> & FieldOptions) {
  return (
    <input
      aria-invalid={error}
      className={cn(
        fieldStyles({ error, variant }),
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:shadow-none',
        error ? 'focus-visible:outline-danger' : 'focus-visible:outline-accent',
        className,
      )}
      {...props}
    />
  );
}
export function Textarea({
  error,
  variant,
  className,
  ...props
}: ComponentProps<'textarea'> & FieldOptions) {
  return (
    <textarea
      aria-invalid={error}
      className={cn(fieldStyles({ error, variant }), 'resize-y', className)}
      {...props}
    />
  );
}
