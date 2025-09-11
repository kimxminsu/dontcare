import { forwardRef } from 'react';
import { BaseInput } from '@/auth/components/shared/BaseInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { EmailVerificationInputProps } from '@/auth/types/input.types';

export const EmailVerificationInput = forwardRef<HTMLInputElement, EmailVerificationInputProps>(
  (
    {
      label = AUTH_UI_TEXTS.EMAIL_VERIFICATION_LABEL,
      placeholder = AUTH_UI_TEXTS.EMAIL_VERIFICATION_PLACEHOLDER,
      ...props
    },
    ref,
  ) => {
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
