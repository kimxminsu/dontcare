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

// 에러 코드 타입
export type PasswordResetErrorCode =
  | 'SEND_VERIFICATION_CODE_FAILED'
  | 'RESET_PASSWORD_FAILED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

// API 엔드포인트 타입
export type AuthApiEndpoint = '/auth/send-verification-code' | '/api/auth/reset-password';
