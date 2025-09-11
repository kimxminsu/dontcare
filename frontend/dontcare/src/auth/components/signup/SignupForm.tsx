import { useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { SignupFormFields } from '@/auth/components/signup/SignupFormFields';
import { SignupFormButtons } from '@/auth/components/signup/SignupFormButtons';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import { useSignupForm } from '@/auth/hooks/useSignupForm';
import { useSignup } from '@/auth/hooks/useSignup';
import { useSignupButtons } from '@/auth/hooks/useSignupButtons';

export const SignupForm = () => {
  const navigate = useNavigate();

  // 커스텀 훅들
  const form = useSignupForm();
  const signup = useSignup();
  const buttons = useSignupButtons({ signup });

  // 회원가입 완료 시 리다이렉트
  useEffect(() => {
    if (signup.currentStep === 'complete') {
      navigate('/login', {
        replace: true,
        state: { message: '회원가입이 완료되었습니다. 로그인해주세요.' },
      });
    }
  }, [signup.currentStep, navigate]);

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-center text-2xl">{AUTH_UI_TEXTS.SIGNUP_TITLE}</CardTitle>
        <CardDescription className="text-center">
          {AUTH_UI_TEXTS.SIGNUP_DESCRIPTION}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit((data) => {
            if (!form.isEmailValid) {
              // Optionally surface UI feedback/focus the email section here.
              return;
            }
            return signup.handleCompleteSignup(data, true);
          })}
        >
          {/* 입력 필드 섹션 */}
          <SignupFormFields
            register={form.register}
            errors={form.errors}
            emailError={signup.emailError}
            otpError={signup.otpError}
            emailValue={form.emailValue}
            emailVerificationValue={form.emailVerificationValue}
            isEmailValid={form.isEmailValid}
            signup={signup}
            getOtpButtonText={buttons.getOtpButtonText}
            getVerifyButtonText={buttons.getVerifyButtonText}
            isAnySignupRequestPending={buttons.isAnySignupRequestPending}
          />

          {/* 회원가입 버튼 */}
          <SignupFormButtons
            isCompleting={signup.isCompleting}
            isAnySignupRequestPending={buttons.isAnySignupRequestPending}
            canCompleteSignup={signup.canCompleteSignup}
            isEmailValid={form.isEmailValid}
          />
        </form>

        {/* 로그인 링크 */}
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
