import type { SignupState } from '@/auth/types/auth.types';

/**
 * 인증 관련 초기 상태 상수
 */
export const INITIAL_SIGNUP_STATE: SignupState = {
  currentStep: 'email-check',
  isLoading: false,
  isEmailChecking: false,
  isOtpRequesting: false,
  isOtpVerifying: false,
  isCompleting: false,
  error: null,
  email: null,
  isEmailVerified: false,
  isOtpVerified: false,
} as const;
