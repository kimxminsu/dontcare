import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { EmailInput } from '@/auth/components/inputs/EmailInput';
import { EmailVerificationInput } from '@/auth/components/inputs/EmailVerificationInput';
import { NameInput } from '@/auth/components/inputs/NameInput';
import { PasswordInput } from '@/auth/components/inputs/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/inputs/ConfirmPasswordInput';
import { signupSchema, type SignupFormValues } from '@/auth/schemas/auth.schemas';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import { useSignup } from '@/auth/hooks/useSignup';
import { useApiRequestStore, API_REQUEST_TYPES } from '@/shared/stores/apiRequestStore';
import { useEffect } from 'react';

export const SignupForm = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onBlur',
  });

  const { isLoading, error, handleSignup, clearError, currentStep } = useSignup();
  const { isTypePending } = useApiRequestStore();

  // 전역 상태를 통한 중복 방지 체크
  const isAnySignupRequestPending =
    isTypePending(API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_REQUEST) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_VERIFY) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_COMPLETE);

  // 성공 시 로그인 페이지로 리다이렉트
  useEffect(() => {
    if (currentStep === 'complete') {
      navigate('/login', {
        replace: true,
        state: { message: '회원가입이 완료되었습니다. 로그인해주세요.' },
      });
    }
  }, [currentStep, navigate]);

  // 에러 발생 시 폼 에러 클리어
  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [error, clearError]);

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-center text-2xl">{AUTH_UI_TEXTS.SIGNUP_TITLE}</CardTitle>
        <CardDescription className="text-center">
          {AUTH_UI_TEXTS.SIGNUP_DESCRIPTION}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleSignup)}>
          {/* 에러 메시지 표시 */}
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          {/* 입력 필드 섹션 */}
          <div className="space-y-1">
            <EmailInput {...register('email')} error={errors.email} autoComplete="email" />

            <EmailVerificationInput
              {...register('emailVerification')}
              error={errors.emailVerification}
            />

            <NameInput {...register('name')} error={errors.name} autoComplete="name" />

            <PasswordInput
              {...register('password')}
              error={errors.password}
              autoComplete="new-password"
            />

            <ConfirmPasswordInput
              {...register('confirmPassword')}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
          </div>

          {/* 버튼 섹션 */}
          <div className="mt-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || isAnySignupRequestPending}
            >
              {isLoading || isAnySignupRequestPending
                ? AUTH_UI_TEXTS.SIGNUP_BUTTON_LOADING
                : AUTH_UI_TEXTS.SIGNUP_BUTTON}
            </Button>
          </div>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.HAVE_ACCOUNT_TEXT}{' '}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {AUTH_UI_TEXTS.LOGIN_LINK}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
