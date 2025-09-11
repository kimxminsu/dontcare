import type { ComponentPropsWithoutRef } from 'react';
import type { FieldError } from 'react-hook-form';

export interface BaseInputProps extends ComponentPropsWithoutRef<'input'> {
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
}

// EmailInput과 PasswordInput은 현재 특화된 props가 없으므로 BaseInputProps를 직접 사용
export interface EmailInputProps extends Omit<BaseInputProps, 'type'> {
  type?: 'email';
}

export interface PasswordInputProps extends Omit<BaseInputProps, 'type'> {
  type?: 'password';
  showRequirements?: boolean;
}

// 회원가입용 입력 컴포넌트 타입들
export interface NameInputProps extends Omit<BaseInputProps, 'type'> {
  type?: 'text';
}

export interface EmailVerificationInputProps extends Omit<BaseInputProps, 'type'> {
  type?: 'text';
}

export interface ConfirmPasswordInputProps extends Omit<BaseInputProps, 'type' | 'autoComplete'> {
  label?: string;
  placeholder?: string;
}
