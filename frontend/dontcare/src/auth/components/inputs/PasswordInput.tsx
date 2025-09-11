import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInput } from '@/auth/components/inputs/BaseInput';

const DEFAULT_TEXTS = {
  LABEL: '비밀번호',
  PLACEHOLDER: '비밀번호를 입력하세요',
  REQUIREMENTS: ['최소 15자 이상', '대소문자, 숫자, 특수문자 조합'],
} as const;

interface PasswordInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
  type?: 'password';
  showRequirements?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label = DEFAULT_TEXTS.LABEL,
      placeholder = DEFAULT_TEXTS.PLACEHOLDER,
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
        description={showRequirements ? [...DEFAULT_TEXTS.REQUIREMENTS] : undefined}
        persistentDescription={showRequirements}
        {...rest}
      />
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
