import { Input } from '@/components/ui/Field';
import { cn } from '@/utils/cn';
import React, { forwardRef } from 'react';

interface AnswerInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'md' | 'lg';
}

export const AnswerInput = forwardRef<HTMLInputElement, AnswerInputProps>(
  ({ className, size = 'md', ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="text"
        className={cn(
          'mb-6 text-center font-bold lowercase focus:bg-soft',
          size === 'lg' && 'min-h-13 px-4 text-lg',
          className,
        )}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        enterKeyHint="go"
        spellCheck="false"
        {...props}
      />
    );
  },
);

AnswerInput.displayName = 'AnswerInput';
