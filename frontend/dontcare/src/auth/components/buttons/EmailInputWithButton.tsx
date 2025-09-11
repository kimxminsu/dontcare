import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { BaseInputWithButton } from '@/auth/components/buttons/BaseInputWithButton';

const DEFAULT_TEXTS = {
  LABEL: '이메일',
  PLACEHOLDER: 'email@example.com',
} as const;

interface EmailInputWithButtonProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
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
  buttonText: string;
  buttonLoading?: boolean;
  buttonDisabled?: boolean;
  onButtonClick: () => void;
}

export const EmailInputWithButton = forwardRef<HTMLInputElement, EmailInputWithButtonProps>(
  ({ label = DEFAULT_TEXTS.LABEL, placeholder = DEFAULT_TEXTS.PLACEHOLDER, ...props }, ref) => {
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
