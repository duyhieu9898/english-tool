import { Clock3 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function EstimatedDuration({
  minutes,
  className,
}: {
  minutes: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-control bg-soft px-2 py-1 text-xs font-semibold text-accent',
        className,
      )}
    >
      <Clock3 size={14} aria-hidden />
      <span className="sr-only">Estimated </span>
      ~{minutes} min
    </span>
  );
}
