import type { FC, ComponentPropsWithRef } from 'react';
import { cn } from '@/utils/cn';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'black' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  shadow?: boolean;
};

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  shadow = false,
  className,
  ...props
}) => {
  const variants = {
    primary: 'bg-action text-navy hover:bg-[#b9e85b]',
    secondary: 'bg-soft text-accent hover:brightness-95',
    success: 'bg-highlight text-positive hover:brightness-95',
    danger: 'bg-[#a5342d] text-white hover:bg-[#842720]',
    outline: 'bg-surface text-ink border-2 border-muted hover:bg-soft',
    ghost: 'text-accent hover:bg-soft',
    black: 'bg-ink text-surface hover:opacity-90',
  };
  const sizes = {
    sm: 'min-h-10 px-3 py-2 text-sm touch-target',
    md: 'min-h-11 px-4 py-2 text-sm',
    lg: 'min-h-13 px-5 py-2.5 text-base',
  };
  return (
    <button
      className={cn(
        'inline-flex max-w-full items-center justify-center gap-2 rounded-control text-center font-bold transition-colors active:brightness-95 disabled:cursor-not-allowed disabled:bg-divider disabled:text-muted disabled:brightness-100',
        variants[variant],
        sizes[size],
        shadow && 'shadow-sm',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};
