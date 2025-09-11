import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInput } from '@/auth/components/inputs/BaseInput';

const DEFAULT_TEXTS = {
  LABEL: '이메일 인증번호',
  PLACEHOLDER: 'OTP를 입력해주세요',
} as const;

interface EmailVerificationInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
  type?: 'text';
}

export const EmailVerificationInput = forwardRef<HTMLInputElement, EmailVerificationInputProps>(
  ({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        type="text"
        label={label}
        placeholder={placeholder}
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={6}
        {...props}
      />
    );
  },
);

EmailVerificationInput.displayName = 'EmailVerificationInput';
