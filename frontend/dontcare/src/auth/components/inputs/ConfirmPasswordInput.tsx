import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInput } from '@/auth/components/inputs/BaseInput';

const DEFAULT_TEXTS = {
  LABEL: '비밀번호 확인',
  PLACEHOLDER: '비밀번호를 다시 입력하세요',
} as const;

interface ConfirmPasswordInputProps
  extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'autoComplete'> {
  error?: FieldError;
  label?: string;
  placeholder?: string;
  description?: string | string[];
  persistentDescription?: boolean;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  errorClassName?: string;
  descriptionClassName?: string;
  containerClassName?: string;
}

export const ConfirmPasswordInput = forwardRef<HTMLInputElement, ConfirmPasswordInputProps>(
  ({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        {...props}
        type="password"
        label={label}
        placeholder={placeholder}
        autoComplete="new-password"
      />
    );
  },
);

ConfirmPasswordInput.displayName = 'ConfirmPasswordInput';
