import type { ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';

export interface BaseInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  error?: FieldError;
  label?: string;
  placeholder?: string;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  errorClassName?: string;
  containerClassName?: string;
}

// EmailInput과 PasswordInput은 현재 특화된 props가 없으므로 BaseInputProps를 직접 사용
export type EmailInputProps = BaseInputProps;
export type PasswordInputProps = BaseInputProps;
