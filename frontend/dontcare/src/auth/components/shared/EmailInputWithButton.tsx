import { forwardRef } from 'react';
import { BaseInputWithButton } from '@/auth/components/shared/BaseInputWithButton';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { BaseInputProps } from '@/auth/types/input.types';

interface EmailInputWithButtonProps extends Omit<BaseInputProps, 'type'> {
  type?: 'email';
  buttonText: string;
  buttonLoading?: boolean;
  buttonDisabled?: boolean;
  onButtonClick: () => void;
}

export const EmailInputWithButton = forwardRef<HTMLInputElement, EmailInputWithButtonProps>(
  (
    { label = AUTH_UI_TEXTS.EMAIL_LABEL, placeholder = AUTH_UI_TEXTS.EMAIL_PLACEHOLDER, ...props },
    ref,
  ) => {
    return (
      <BaseInputWithButton
        ref={ref}
        {...props}
        type="email"
        label={label}
        placeholder={placeholder}
        autoComplete="email"
        inputMode="email"
      />
    );
  },
);

EmailInputWithButton.displayName = 'EmailInputWithButton';
