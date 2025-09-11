import { forwardRef } from 'react';
import { BaseInput } from '@/auth/components/shared/BaseInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { PasswordInputProps } from '@/auth/types/input.types';

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label = AUTH_UI_TEXTS.PASSWORD_LABEL,
      placeholder = AUTH_UI_TEXTS.PASSWORD_PLACEHOLDER,
      showRequirements = true,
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
        description={showRequirements ? [...AUTH_UI_TEXTS.PASSWORD_REQUIREMENTS] : undefined}
        persistentDescription={showRequirements}
        {...props}
      />
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
