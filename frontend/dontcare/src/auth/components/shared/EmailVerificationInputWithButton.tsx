import { forwardRef } from 'react';
import { BaseInputWithButton } from '@/auth/components/shared/BaseInputWithButton';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { BaseInputProps } from '@/auth/types/input.types';

interface EmailVerificationInputWithButtonProps extends Omit<BaseInputProps, 'type'> {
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
>(
  (
    {
      label = AUTH_UI_TEXTS.EMAIL_VERIFICATION_LABEL,
      placeholder = AUTH_UI_TEXTS.EMAIL_VERIFICATION_PLACEHOLDER,
      ...props
    },
    ref,
  ) => {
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
  },
);

EmailVerificationInputWithButton.displayName = 'EmailVerificationInputWithButton';
