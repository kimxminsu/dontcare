import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInput } from '@/auth/components/inputs/BaseInput';

const DEFAULT_TEXTS = {
  LABEL: '이름',
  PLACEHOLDER: '홍길동',
} as const;

interface NameInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
}

export const NameInput = forwardRef<HTMLInputElement, NameInputProps>(
  ({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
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
