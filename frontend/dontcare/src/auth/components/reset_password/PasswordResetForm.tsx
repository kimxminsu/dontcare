import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { usePasswordReset } from '@/auth/hooks/usePasswordReset';
import { PasswordResetStep1 } from '@/auth/components/reset_password/PasswordResetStep1';
import { PasswordResetStep2 } from '@/auth/components/reset_password/PasswordResetStep2';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';

export const PasswordResetForm = () => {
  const {
    currentStep,
    step1Data,
    isLoading,
    isVerificationCodeLoading,
    error,
    step1Form,
    step2Form,
    handleStep1Submit,
    handleStep2Submit,
    handleBackToStep1,
    handleResendVerificationCode,
    clearError,
  } = usePasswordReset();

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-center text-2xl font-bold">
          {AUTH_UI_TEXTS.PASSWORD_RESET_TITLE}
        </CardTitle>
        <CardDescription className="text-center">
          {currentStep === 1
            ? AUTH_UI_TEXTS.PASSWORD_RESET_DESCRIPTION_STEP1
            : AUTH_UI_TEXTS.PASSWORD_RESET_DESCRIPTION_STEP2}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 단계 표시기 - 접근성 개선 */}
        <div
          className="flex items-center justify-center space-x-2"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={2}
          aria-label={AUTH_UI_TEXTS.PASSWORD_RESET_PROGRESS_ARIA_LABEL.replace(
            '{currentStep}',
            currentStep.toString(),
          )}
        >
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
              currentStep >= 1
                ? 'bg-primary text-primary-foreground forced-colors:bg-[ButtonText] forced-colors:text-[ButtonFace]'
                : 'bg-muted text-muted-foreground forced-colors:bg-[ButtonFace] forced-colors:text-[ButtonText]'
            }`}
            aria-current={currentStep === 1 ? 'step' : undefined}
          >
            1
          </div>
          <div
            className={`h-1 w-8 transition-colors ${
              currentStep >= 2
                ? 'bg-primary forced-colors:bg-[ButtonText]'
                : 'bg-muted forced-colors:bg-[ButtonFace]'
            }`}
            aria-hidden="true"
          />
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
              currentStep >= 2
                ? 'bg-primary text-primary-foreground forced-colors:bg-[ButtonText] forced-colors:text-[ButtonFace]'
                : 'bg-muted text-muted-foreground forced-colors:bg-[ButtonFace] forced-colors:text-[ButtonText]'
            }`}
            aria-current={currentStep === 2 ? 'step' : undefined}
          >
            2
          </div>
        </div>

        {/* 1단계: 이메일 인증 */}
        {currentStep === 1 && (
          <PasswordResetStep1
            form={step1Form}
            onSubmit={handleStep1Submit}
            isLoading={isVerificationCodeLoading}
            error={error}
            onClearError={clearError}
          />
        )}

        {/* 2단계: 비밀번호 재생성 */}
        {currentStep === 2 && (
          <PasswordResetStep2
            form={step2Form}
            onSubmit={handleStep2Submit}
            onBack={handleBackToStep1}
            onResendVerificationCode={handleResendVerificationCode}
            email={step1Data?.email || ''}
            isLoading={isLoading}
            isVerificationCodeLoading={isVerificationCodeLoading}
            error={error}
            onClearError={clearError}
          />
        )}

        {/* 로그인 페이지로 돌아가기 링크 */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.REMEMBER_PASSWORD_TEXT}{' '}
            <Link
              to="/login"
              className="font-medium text-primary"
              aria-label={AUTH_UI_TEXTS.LOGIN_PAGE_LINK_ARIA_LABEL}
            >
              {AUTH_UI_TEXTS.LOGIN_LINK}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
