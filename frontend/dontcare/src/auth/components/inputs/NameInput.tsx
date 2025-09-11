import { forwardRef } from 'react';
import { BaseInput } from '@/auth/components/inputs/BaseInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { NameInputProps } from '@/auth/types/input.types';

export const NameInput = forwardRef<HTMLInputElement, NameInputProps>(
  (
    { label = AUTH_UI_TEXTS.NAME_LABEL, placeholder = AUTH_UI_TEXTS.NAME_PLACEHOLDER, ...props },
    ref,
  ) => {
    return (
      <BaseInput
        ref={ref}
        type="text"
        label={label}
        placeholder={placeholder}
        autoComplete="name"
        {...props}
      />
    );
  },
);

NameInput.displayName = 'NameInput';
