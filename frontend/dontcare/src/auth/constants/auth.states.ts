import type { SignupState } from '@/auth/types/signup.types';

/**
 * 인증 관련 초기 상태 상수
 */
export const INITIAL_SIGNUP_STATE: SignupState = {
  // 단계 상태
  currentStep: 'initial',

  // 로딩 상태
  isEmailChecking: false,
  isOtpRequesting: false,
  isOtpVerifying: false,
  isCompleting: false,

  // 데이터 상태
  email: null,
  isEmailChecked: false,
  isOtpRequested: false,
  isOtpVerified: false,

  // 카운터 상태
  otpResendCount: 0,
  otpVerifyAttemptCount: 0,

  // UI 상태
  showOtpInput: false,
  showResetModal: false,

  // 에러 상태
  error: null,
} as const;

/**
 * OTP 관련 제한 상수
 */
export const OTP_LIMITS = {
  MAX_RESEND_COUNT: 5,
  MAX_VERIFY_ATTEMPT_COUNT: 5,
} as const;
