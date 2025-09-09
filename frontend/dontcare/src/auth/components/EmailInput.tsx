import { forwardRef, useId } from 'react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';
import type { EmailInputProps } from '@/auth/types/input.types';

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  (
    {
      error,
      id: idProp,
      label = '이메일',
      placeholder = 'email@example.com',
      className,
      labelClassName,
      inputClassName,
      errorClassName,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? `email-${autoId}`;
    const errorId = `${id}-error`;
    const describedBy = error?.message ? errorId : undefined;

    return (
      <div className={cn('space-y-1.5', containerClassName, className)}>
        <Label htmlFor={id} className={cn(labelClassName)}>
          {label}
        </Label>
        <Input
          id={id}
          type="email"
          placeholder={placeholder}
          ref={ref}
          autoComplete="email"
          inputMode="email"
          aria-invalid={!!error}
          aria-describedby={describedBy}
          aria-errormessage={error?.message ? errorId : undefined}
          className={cn(inputClassName)}
          {...props}
        />
        <div className="min-h-[1rem] pl-1">
          <p
            id={errorId}
            role="alert"
            aria-live="assertive"
            className={cn(
              'text-sm font-medium text-destructive transition-opacity duration-200',
              error?.message ? 'opacity-100' : 'opacity-0',
              errorClassName,
            )}
          >
            {error?.message || '\u00A0'}
          </p>
        </div>
      </div>
    );
  },
);

EmailInput.displayName = 'EmailInput';
