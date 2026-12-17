import type { FC, HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: 'white' | 'blue' | 'green' | 'red' | 'yellow' | 'teal';
  size?: 'sm' | 'md';
  shadow?: boolean;
}

export const Badge: FC<BadgeProps> = ({
  children,
  color = 'white',
  size = 'md',
  shadow = false,
  className,
  ...props
}) => {
  const colors = {
    white: 'bg-surface text-ink',
    blue: 'bg-soft text-accent',
    green: 'bg-action text-navy',
    red: 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200',
    yellow: 'bg-amber-100 text-amber-950',
    teal: 'bg-highlight text-positive',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold',
        colors[color],
        size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1 text-sm',
        shadow && 'shadow-sm',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
};
