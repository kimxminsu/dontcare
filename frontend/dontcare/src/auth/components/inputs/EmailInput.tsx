import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInput } from '@/auth/components/inputs/BaseInput';

const DEFAULT_TEXTS = {
  LABEL: '이메일',
  PLACEHOLDER: 'email@example.com',
} as const;

interface EmailInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
  type?: 'email';
}

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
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
