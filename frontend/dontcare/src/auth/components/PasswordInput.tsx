import { forwardRef, useId, type InputHTMLAttributes } from 'react';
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
      placeholder = '비밀번호를 입력하세요',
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
    const userAriaDescribedBy = (props as InputHTMLAttributes<HTMLInputElement>)[
      'aria-describedby'
    ];
    const mergedDescribedBy =
      [userAriaDescribedBy, error?.message ? errorId : undefined].filter(Boolean).join(' ') ||
      undefined;
    const userAriaInvalid = (props as InputHTMLAttributes<HTMLInputElement>)['aria-invalid'];
    const ariaInvalid = error ? true : userAriaInvalid;

    return (
      <div className={cn('space-y-1.5', containerClassName, className)}>
        <Label htmlFor={id} className={cn(labelClassName)}>
          {label}
        </Label>
        <Input
          id={id}
          placeholder={placeholder}
          {...props}
          type="password"
          aria-invalid={ariaInvalid}
          aria-describedby={mergedDescribedBy}
          ref={ref}
          className={cn(inputClassName)}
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

PasswordInput.displayName = 'PasswordInput';
