import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInputWithButton } from '@/auth/components/buttons/BaseInputWithButton';

const DEFAULT_TEXTS = {
  LABEL: '이메일 인증번호',
  PLACEHOLDER: 'OTP를 입력해주세요',
} as const;

interface EmailVerificationInputWithButtonProps
  extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
  buttonText: string;
  buttonLoading?: boolean;
  buttonDisabled?: boolean;
  onButtonClick: () => void;
  show?: boolean;
}

export const EmailVerificationInputWithButton = forwardRef<
  HTMLInputElement,
  EmailVerificationInputWithButtonProps
>(({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
  return (
    <BaseInputWithButton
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
});

EmailVerificationInputWithButton.displayName = 'EmailVerificationInputWithButton';
