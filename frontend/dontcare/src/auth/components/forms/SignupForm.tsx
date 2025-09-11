import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { EmailInputWithButton } from '@/auth/components/inputs/EmailInputWithButton';
import { EmailVerificationInputWithButton } from '@/auth/components/inputs/EmailVerificationInputWithButton';
import { NameInput } from '@/auth/components/inputs/NameInput';
import { PasswordInput } from '@/auth/components/inputs/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/inputs/ConfirmPasswordInput';
import { SignupResetModal } from '@/auth/components/modals/SignupResetModal';
import { signupSchema, type SignupFormValues } from '@/auth/schemas/auth.schemas';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import { useSignup } from '@/auth/hooks/useSignup';
import { useApiRequestStore, API_REQUEST_TYPES } from '@/shared/stores/apiRequestStore';

export const SignupForm = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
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

  const signup = useSignup();
  const { isTypePending } = useApiRequestStore();

  // 분리된 에러들
  const { emailError, otpError } = signup;

  // 폼 값 감시
  const emailValue = watch('email');
  const emailVerificationValue = watch('emailVerification');

  // 회원가입 완료 시 리다이렉트
  useEffect(() => {
    if (signup.currentStep === 'complete') {
      navigate('/login', {
        replace: true,
        state: { message: '회원가입이 완료되었습니다. 로그인해주세요.' },
      });
    }
  }, [signup.currentStep, navigate]);

  // 이메일 유효성 검사 (React Hook Form + Zod 활용)
  const isEmailValid = Boolean(emailValue && !errors.email);

  // 전역 상태를 통한 중복 방지 체크
  const isAnySignupRequestPending =
    isTypePending(API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_REQUEST) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_VERIFY) ||
    isTypePending(API_REQUEST_TYPES.SIGNUP_COMPLETE);

  // 버튼 텍스트 결정 로직
  const getOtpButtonText = () => {
    if (signup.isOtpRequesting) {
      return signup.otpResendCount === 0
        ? AUTH_UI_TEXTS.OTP_SEND_BUTTON_LOADING
        : AUTH_UI_TEXTS.OTP_RESEND_BUTTON_LOADING;
    }
    return signup.otpResendCount === 0
      ? AUTH_UI_TEXTS.OTP_SEND_BUTTON
      : AUTH_UI_TEXTS.OTP_RESEND_BUTTON;
  };

  const getVerifyButtonText = () => {
    return signup.isOtpVerifying
      ? AUTH_UI_TEXTS.OTP_VERIFY_BUTTON_LOADING
      : AUTH_UI_TEXTS.OTP_VERIFY_BUTTON;
  };

  return (
    <>
      <Card className="mx-auto w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-center text-2xl">{AUTH_UI_TEXTS.SIGNUP_TITLE}</CardTitle>
          <CardDescription className="text-center">
            {AUTH_UI_TEXTS.SIGNUP_DESCRIPTION}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => signup.handleCompleteSignup(data, isEmailValid))}>
            {/* 입력 필드 섹션 */}
            <div className="space-y-1">
              {/* 이메일 입력창 (내부 버튼 포함) */}
              <EmailInputWithButton
                {...register('email')}
                error={
                  errors.email || (emailError ? { message: emailError, type: 'manual' } : undefined)
                }
                autoComplete="email"
                buttonText={getOtpButtonText()}
                buttonLoading={signup.isOtpRequesting}
                buttonDisabled={!signup.canSendOtp(isEmailValid) && !signup.canResendOtp}
                onButtonClick={
                  signup.otpResendCount === 0
                    ? () => signup.handleSendOtp(emailValue, isEmailValid)
                    : () => signup.handleResendOtp()
                }
                labelClassName="text-sm font-semibold text-foreground"
              />

              {/* 재발송 횟수 표시 */}
              {signup.otpResendCount > 0 && (
                <div className="pl-1">
                  <p className="text-xs text-muted-foreground">
                    {AUTH_UI_TEXTS.OTP_RESEND_COUNT_MESSAGE.replace(
                      '{count}',
                      signup.otpResendCount.toString(),
                    )}
                  </p>
                </div>
              )}

              {/* 이메일 인증번호 입력창 (토글 애니메이션) */}
              <EmailVerificationInputWithButton
                {...register('emailVerification')}
                error={
                  errors.emailVerification ||
                  (otpError ? { message: otpError, type: 'manual' } : undefined)
                }
                show={signup.showOtpInput}
                buttonText={getVerifyButtonText()}
                buttonLoading={signup.isOtpVerifying}
                buttonDisabled={!signup.canVerifyOtp || !emailVerificationValue}
                onButtonClick={() => signup.handleVerifyOtp(emailVerificationValue)}
                labelClassName="text-sm font-semibold text-foreground"
              />

              {/* 인증 시도 횟수 표시 */}
              {signup.showOtpInput && signup.otpVerifyAttemptCount > 0 && (
                <div className="pl-1">
                  <p className="text-xs text-muted-foreground">
                    {AUTH_UI_TEXTS.OTP_VERIFY_ATTEMPT_MESSAGE.replace(
                      '{count}',
                      signup.otpVerifyAttemptCount.toString(),
                    )}
                  </p>
                </div>
              )}

              {/* 이름 입력창 */}
              <NameInput
                {...register('name')}
                error={errors.name}
                autoComplete="name"
                labelClassName="text-sm font-semibold text-foreground"
              />

              {/* 비밀번호 입력창 */}
              <PasswordInput
                {...register('password')}
                error={errors.password}
                autoComplete="new-password"
                labelClassName="text-sm font-semibold text-foreground"
              />

              {/* 비밀번호 확인 입력창 */}
              <ConfirmPasswordInput
                {...register('confirmPassword')}
                error={errors.confirmPassword}
                autoComplete="new-password"
                labelClassName="text-sm font-semibold text-foreground"
              />
            </div>

            {/* 회원가입 버튼 */}
            <div className="mt-6">
              <Button
                type="submit"
                className="w-full"
                disabled={
                  !signup.canCompleteSignup(isEmailValid) ||
                  signup.isCompleting ||
                  isAnySignupRequestPending
                }
              >
                {signup.isCompleting || isAnySignupRequestPending
                  ? AUTH_UI_TEXTS.SIGNUP_BUTTON_LOADING
                  : AUTH_UI_TEXTS.SIGNUP_BUTTON}
              </Button>
            </div>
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

      {/* 초기화 모달 */}
      <SignupResetModal
        open={signup.showResetModal}
        errorType={signup.getModalErrorType()}
        onReset={signup.resetForm}
      />
    </>
  );
};
