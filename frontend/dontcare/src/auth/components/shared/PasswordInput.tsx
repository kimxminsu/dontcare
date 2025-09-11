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
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { type: _ignoredType, ...rest } = props;
    // _ignoredType은 의도적으로 무시됨 (type prop을 password로 고정하기 위해)
    return (
      <BaseInput
        ref={ref}
        type="password"
        label={label}
        placeholder={placeholder}
        description={showRequirements ? [...AUTH_UI_TEXTS.PASSWORD_REQUIREMENTS] : undefined}
        persistentDescription={showRequirements}
        {...rest}
      />
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
