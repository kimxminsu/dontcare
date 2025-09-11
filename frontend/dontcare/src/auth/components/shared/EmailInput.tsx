import { forwardRef } from 'react';
import { BaseInput } from '@/auth/components/shared/BaseInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { EmailInputProps } from '@/auth/types/input.types';

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  (
    { label = AUTH_UI_TEXTS.EMAIL_LABEL, placeholder = AUTH_UI_TEXTS.EMAIL_PLACEHOLDER, ...props },
    ref,
  ) => {
    return (
      <BaseInput
        ref={ref}
        {...props}
        type="email"
        autoComplete="email"
        inputMode="email"
        label={label}
        placeholder={placeholder}
      />
    );
  },
);

EmailInput.displayName = 'EmailInput';
