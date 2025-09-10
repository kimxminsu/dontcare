import { forwardRef, useId } from 'react';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';
import type { ConfirmPasswordInputProps } from '@/auth/types/input.types';

export const ConfirmPasswordInput = forwardRef<HTMLInputElement, ConfirmPasswordInputProps>(
  (
    {
      error,
      id: idProp,
      label = '비밀번호 확인',
      placeholder = '비밀번호를 다시 입력하세요',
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
    const id = idProp ?? `confirm-password-${autoId}`;
    const errorId = `${id}-error`;
    const describedBy = error?.message ? errorId : undefined;

    return (
      <div className={cn('space-y-1.5', containerClassName, className)}>
        <Label htmlFor={id} className={cn(labelClassName)}>
          {label}
        </Label>
        <Input
          {...props}
          id={id}
          type="password"
          placeholder={placeholder}
          aria-invalid={!!error?.message}
          aria-describedby={describedBy}
          ref={ref}
          autoComplete="new-password"
          className={cn(inputClassName)}
        />
        <div className="min-h-[1rem] pl-1">
          <p
            id={errorId}
            role={error?.message ? 'alert' : undefined}
            aria-live={error?.message ? 'assertive' : undefined}
            aria-hidden={error?.message ? undefined : true}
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

ConfirmPasswordInput.displayName = 'ConfirmPasswordInput';
