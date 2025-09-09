import { forwardRef, useId } from 'react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';
import type { PasswordInputProps } from '@/auth/types/input.types';

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      error,
      id: idProp,
      label = '비밀번호',
      placeholder = '********',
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
    const id = idProp ?? `password-${autoId}`;
    const errorId = `${id}-error`;
    const describedBy = error?.message ? errorId : undefined;

    return (
      <div className={cn('space-y-2', containerClassName, className)}>
        <Label htmlFor={id} className={cn('', labelClassName)}>
          {label}
        </Label>
        <Input
          id={id}
          type="password"
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          ref={ref}
          className={cn('', inputClassName)}
          {...props}
        />
        {error?.message && (
          <p
            id={errorId}
            role="alert"
            aria-live="assertive"
            className={cn('text-sm font-medium text-destructive', errorClassName)}
          >
            {error.message}
          </p>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
