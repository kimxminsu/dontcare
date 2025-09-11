import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema, type SignupFormValues } from '@/auth/schemas/auth.schemas';
import type { UseSignupFormReturn } from '@/auth/types/signup.types';

export const useSignupForm = (): UseSignupFormReturn => {
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      emailVerification: '',
      name: '',
      password: '',
      confirmPassword: '',
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = form;

  // 폼 값 감시
  const emailValue = watch('email');
  const emailVerificationValue = watch('emailVerification');

  // 이메일 유효성 검사 (React Hook Form + Zod 활용)
  const isEmailValid = Boolean(emailValue && !errors.email);

  return {
    register,
    handleSubmit,
    watch,
    errors,
    emailValue,
    emailVerificationValue,
    isEmailValid,
  };
};
