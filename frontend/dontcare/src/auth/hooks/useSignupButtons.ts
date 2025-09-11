import { useApiRequestStore, API_REQUEST_TYPES } from '@/shared/stores/apiRequestStore';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { UseSignupButtonsReturn, UseSignupReturn } from '@/auth/types/signup.types';

interface UseSignupButtonsProps {
  signup: UseSignupReturn;
}

export const useSignupButtons = ({ signup }: UseSignupButtonsProps): UseSignupButtonsReturn => {
  const { isTypePending } = useApiRequestStore();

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

  return {
    getOtpButtonText,
    getVerifyButtonText,
    isAnySignupRequestPending,
  };
};
