import type { UseFormReturn } from 'react-hook-form';
import type {
  SignupFormValues,
  PasswordResetStep1Values,
  PasswordResetStep2Values,
} from '@/auth/schemas/auth.schemas';

// API 응답 타입 정의
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 에러 타입 정의
export class PasswordResetError extends Error {
  public code: string;
  public statusCode?: number;

  constructor(message: string, code: string, statusCode?: number) {
    super(message);
    this.name = 'PasswordResetError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

// 비밀번호 재생성 훅의 상태 타입 정의
export interface PasswordResetState {
  currentStep: 1 | 2;
  step1Data: PasswordResetStep1Values | null;
  isLoading: boolean;
  isVerificationCodeLoading: boolean;
  error: string | null;
}

// 비밀번호 재생성 훅의 반환 타입 정의
export interface UsePasswordResetReturn {
  // 상태
  currentStep: 1 | 2;
  step1Data: PasswordResetStep1Values | null;
  isLoading: boolean;
  isVerificationCodeLoading: boolean;
  error: string | null;

  // 폼 관련
  step1Form: UseFormReturn<PasswordResetStep1Values>;
  step2Form: UseFormReturn<PasswordResetStep2Values>;

  // 액션 함수들
  handleStep1Submit: (data: PasswordResetStep1Values) => Promise<void>;
  handleStep2Submit: (data: PasswordResetStep2Values) => Promise<void>;
  handleBackToStep1: () => void;
  handleResendVerificationCode: () => Promise<void>;
  clearError: () => void;
}

// 회원가입 폼 Props 타입
export interface SignupFormProps {
  onSubmit: (data: SignupFormValues) => void;
  isLoading?: boolean;
}

// 비밀번호 재생성 폼 Props 타입들
export interface PasswordResetStep1Props {
  form: UseFormReturn<PasswordResetStep1Values>;
  onSubmit: (data: PasswordResetStep1Values) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  onClearError: () => void;
}

export interface PasswordResetStep2Props {
  form: UseFormReturn<PasswordResetStep2Values>;
  onSubmit: (data: PasswordResetStep2Values) => Promise<void>;
  onBack: () => void;
  onResendVerificationCode: () => Promise<void>;
  email: string;
  isLoading: boolean;
  isVerificationCodeLoading: boolean;
  error: string | null;
  onClearError: () => void;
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
  getModalErrorType: () => 'otp-verify-failed' | 'signup-complete-failed';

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
export type PasswordResetErrorCode =
  | 'SEND_VERIFICATION_CODE_FAILED'
  | 'RESET_PASSWORD_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export type SignupErrorCode =
  | 'EMAIL_DUPLICATE_CHECK_FAILED'
  | 'OTP_REQUEST_FAILED'
  | 'OTP_VERIFY_FAILED'
  | 'SIGNUP_COMPLETE_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

// API 엔드포인트 타입
export type AuthApiEndpoint =
  | '/auth/send-verification-code'
  | '/auth/reset-password'
  | '/auth/signup/email/check/'
  | '/auth/signup/otp/request/'
  | '/auth/signup/otp/verify/'
  | '/auth/signup/otp/complete/';
