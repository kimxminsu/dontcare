import type { UseFormReturn } from 'react-hook-form';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';

// 회원가입 폼 Props 타입
export interface SignupFormProps {
  onSubmit: (data: SignupFormValues) => void;
  isLoading?: boolean;
}

// 회원가입 API 응답 타입들
export interface SignupEmailCheckResponse {
  detail: string;
}

export interface SignupOtpRequestResponse {
  detail: string;
}

export interface SignupOtpVerifyResponse {
  detail: string;
}

export interface SignupCompleteResponse {
  detail: string;
}

// 회원가입 상태 타입
export interface SignupState {
  // 단계 상태
  currentStep: 'initial' | 'otp-input-visible' | 'otp-verified' | 'complete';

  // 로딩 상태
  isEmailChecking: boolean;
  isOtpRequesting: boolean;
  isOtpVerifying: boolean;
  isCompleting: boolean;

  // 데이터 상태
  email: string | null;
  isEmailChecked: boolean;
  isOtpRequested: boolean;
  isOtpVerified: boolean;

  // 카운터 상태
  otpResendCount: number;
  otpVerifyAttemptCount: number;

  // UI 상태
  showOtpInput: boolean;
  showResetModal: boolean;

  // 에러 상태
  error: string | null;
}

// 회원가입 훅의 반환 타입
export interface UseSignupReturn {
  // 상태
  currentStep: 'initial' | 'otp-input-visible' | 'otp-verified' | 'complete';
  isEmailChecking: boolean;
  isOtpRequesting: boolean;
  isOtpVerifying: boolean;
  isCompleting: boolean;
  email: string | null;
  isEmailChecked: boolean;
  isOtpRequested: boolean;
  isOtpVerified: boolean;
  otpResendCount: number;
  otpVerifyAttemptCount: number;
  showOtpInput: boolean;
  showResetModal: boolean;
  error: string | null;

  // 분리된 에러들
  emailError: string | null;
  otpError: string | null;
  signupError: string | null;
  getModalErrorType: () => Extract<SignupErrorCode, 'OTP_VERIFY_FAILED' | 'SIGNUP_COMPLETE_FAILED'>;

  // 유효성 검사 상태
  canSendOtp: (isEmailValid: boolean) => boolean;
  canResendOtp: boolean;
  canVerifyOtp: boolean;
  canCompleteSignup: (isEmailValid: boolean) => boolean;

  // 개별 액션 함수들
  checkEmailDuplicate: (email: string) => Promise<void>;
  requestOtp: (email: string) => Promise<void>;
  resendOtp: () => Promise<void>;
  verifyOtp: (code: string) => Promise<void>;
  completeSignup: (data: SignupFormValues) => Promise<void>;

  // UI 레벨 핸들러들
  handleSendOtp: (emailValue: string, isEmailValid: boolean) => Promise<void>;
  handleResendOtp: () => Promise<void>;
  handleVerifyOtp: (emailVerificationValue: string) => Promise<void>;
  handleCompleteSignup: (data: SignupFormValues, isEmailValid: boolean) => Promise<void>;

  // 유틸리티 함수들
  clearError: () => void;
  resetForm: () => void;
  closeResetModal: () => void;
}

// 에러 코드 타입
export type SignupErrorCode =
  | 'EMAIL_DUPLICATE_CHECK_FAILED'
  | 'OTP_REQUEST_FAILED'
  | 'OTP_VERIFY_FAILED'
  | 'SIGNUP_COMPLETE_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

// 회원가입 API 엔드포인트 타입
export type SignupApiEndpoint =
  | '/auth/signup/email/check/'
  | '/auth/signup/otp/request/'
  | '/auth/signup/otp/verify/'
  | '/auth/signup/otp/complete/';

// 폼 관련 타입들
export interface UseSignupFormReturn {
  register: UseFormReturn<SignupFormValues>['register'];
  handleSubmit: UseFormReturn<SignupFormValues>['handleSubmit'];
  watch: UseFormReturn<SignupFormValues>['watch'];
  errors: UseFormReturn<SignupFormValues>['formState']['errors'];
  emailValue: string;
  emailVerificationValue: string;
  isEmailValid: boolean;
}

export interface UseSignupButtonsReturn {
  getOtpButtonText: () => string;
  getVerifyButtonText: () => string;
  isAnySignupRequestPending: boolean;
}

// 컴포넌트 Props 타입들
export interface SignupFormFieldsProps {
  register: UseFormReturn<SignupFormValues>['register'];
  errors: UseFormReturn<SignupFormValues>['formState']['errors'];
  emailError: string | null;
  otpError: string | null;
  emailValue: string;
  emailVerificationValue: string;
  isEmailValid: boolean;
  signup: UseSignupReturn;
  getOtpButtonText: () => string;
  getVerifyButtonText: () => string;
  isAnySignupRequestPending: boolean;
}

export interface SignupFormButtonsProps {
  isCompleting: boolean;
  isAnySignupRequestPending: boolean;
  canCompleteSignup: (isEmailValid: boolean) => boolean;
  isEmailValid: boolean;
}
