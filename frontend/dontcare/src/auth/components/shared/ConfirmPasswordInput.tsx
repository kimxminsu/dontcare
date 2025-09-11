import { forwardRef } from 'react';
import { BaseInput } from '@/auth/components/shared/BaseInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { ConfirmPasswordInputProps } from '@/auth/types/input.types';

export const ConfirmPasswordInput = forwardRef<HTMLInputElement, ConfirmPasswordInputProps>(
  (
    {
      label = AUTH_UI_TEXTS.CONFIRM_PASSWORD_LABEL,
      placeholder = AUTH_UI_TEXTS.CONFIRM_PASSWORD_PLACEHOLDER,
      ...props
    },
    ref,
  ) => {
    return (
      <BaseInput
        ref={ref}
        type="password"
        label={label}
        placeholder={placeholder}
        autoComplete="new-password"
        {...props}
      />
    );
  },
);

ConfirmPasswordInput.displayName = 'ConfirmPasswordInput';
