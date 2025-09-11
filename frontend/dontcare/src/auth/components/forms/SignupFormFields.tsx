import { EmailInputWithButton } from '@/auth/components/inputs/EmailInputWithButton';
import { EmailVerificationInputWithButton } from '@/auth/components/inputs/EmailVerificationInputWithButton';
import { NameInput } from '@/auth/components/inputs/NameInput';
import { PasswordInput } from '@/auth/components/inputs/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/inputs/ConfirmPasswordInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { SignupFormFieldsProps } from '@/auth/types/signup.types';

export const SignupFormFields = ({
  register,
  errors,
  emailError,
  otpError,
  emailValue,
  emailVerificationValue,
  isEmailValid,
  signup,
  getOtpButtonText,
  getVerifyButtonText,
}: SignupFormFieldsProps) => {
  return (
    <div className="space-y-1">
      {/* 이메일 입력창 (내부 버튼 포함) */}
      <EmailInputWithButton
        {...register('email')}
        error={errors.email || (emailError ? { message: emailError, type: 'manual' } : undefined)}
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
          errors.emailVerification || (otpError ? { message: otpError, type: 'manual' } : undefined)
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
  );
};
