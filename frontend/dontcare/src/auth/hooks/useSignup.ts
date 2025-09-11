import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';
import { emailVerificationSchema } from '@/auth/schemas/auth.schemas';
import type { UseSignupReturn, SignupState } from '@/auth/types/signup.types';
import { PasswordResetError } from '@/auth/types/auth.types';
import { useApiRequestStore, API_REQUEST_TYPES } from '@/shared/stores/apiRequestStore';
import { INITIAL_SIGNUP_STATE, OTP_LIMITS } from '@/auth/constants/auth.states';

export const useSignup = (): UseSignupReturn => {
  const [state, setState] = useState<SignupState>(INITIAL_SIGNUP_STATE);
  const { isTypePending } = useApiRequestStore();

  // 에러를 타입별로 분리
  const emailError =
    state.error && (state.isEmailChecking || state.isOtpRequesting) ? state.error : null;
  const otpError = state.error && state.isOtpVerifying ? state.error : null;
  const signupError = state.error && state.isCompleting ? state.error : null;

  // 모달에서 사용할 에러 타입 결정
  const getModalErrorType = () => {
    if (state.error && state.isOtpVerifying) return 'OTP_VERIFY_FAILED';
    if (state.error && state.isCompleting) return 'SIGNUP_COMPLETE_FAILED';
    return 'OTP_VERIFY_FAILED'; // 기본값
  };

  // 이메일 중복 체크 뮤테이션
  const emailCheckMutation = useMutation({
    mutationFn: async (email: string) => {
      const { authApiClient } = await import('@/auth/services/apiClient');
      return authApiClient.checkEmailDuplicate(email);
    },
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isEmailChecking: false,
        isEmailChecked: true,
        error: null,
      }));
    },
    onError: (error: PasswordResetError) => {
      setState((prev) => ({
        ...prev,
        isEmailChecking: false,
        error: error.message,
      }));
    },
  });

  // OTP 요청 뮤테이션
  const otpRequestMutation = useMutation({
    mutationFn: async (email: string) => {
      const { authApiClient } = await import('@/auth/services/apiClient');
      return authApiClient.requestSignupOtp(email);
    },
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isOtpRequesting: false,
        isOtpRequested: true,
        showOtpInput: true,
        currentStep: 'otp-input-visible',
        otpResendCount: prev.otpResendCount + 1,
        error: null,
      }));
    },
    onError: (error: PasswordResetError) => {
      setState((prev) => ({
        ...prev,
        isOtpRequesting: false,
        error: error.message,
      }));
    },
  });

  // OTP 검증 뮤테이션
  const otpVerifyMutation = useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      const { authApiClient } = await import('@/auth/services/apiClient');
      return authApiClient.verifySignupOtp(email, code);
    },
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isOtpVerifying: false,
        isOtpVerified: true,
        showOtpInput: false,
        currentStep: 'otp-verified',
        error: null,
      }));
    },
    onError: (error: PasswordResetError) => {
      setState((prev) => ({
        ...prev,
        isOtpVerifying: false,
        otpVerifyAttemptCount: prev.otpVerifyAttemptCount + 1,
        error: error.message,
      }));

      // 인증 시도 횟수가 최대치에 도달하면 리셋 모달 표시
      if (state.otpVerifyAttemptCount + 1 >= OTP_LIMITS.MAX_VERIFY_ATTEMPT_COUNT) {
        setState((prev) => ({ ...prev, showResetModal: true }));
      }
    },
  });

  // 회원가입 완료 뮤테이션
  const signupCompleteMutation = useMutation({
    mutationFn: async ({
      email,
      password1,
      password2,
    }: {
      email: string;
      password1: string;
      password2: string;
    }) => {
      const { authApiClient } = await import('@/auth/services/apiClient');
      return authApiClient.completeSignup(email, password1, password2);
    },
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isCompleting: false,
        currentStep: 'complete',
        error: null,
      }));
    },
    onError: (error: PasswordResetError) => {
      setState((prev) => ({
        ...prev,
        isCompleting: false,
        error: error.message,
        showResetModal: true, // 회원가입 완료 에러 시 모달 표시
      }));
    },
  });

  // 유효성 검사 상태 계산 (이메일 유효성은 외부에서 전달받음)
  const canSendOtp = (isEmailValid: boolean) =>
    isEmailValid && !state.isOtpRequesting && !isTypePending(API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK);
  const canResendOtp =
    state.isOtpRequested &&
    state.otpResendCount < OTP_LIMITS.MAX_RESEND_COUNT &&
    !state.isOtpRequesting;
  const canVerifyOtp =
    state.showOtpInput &&
    !state.isOtpVerifying &&
    state.otpVerifyAttemptCount < OTP_LIMITS.MAX_VERIFY_ATTEMPT_COUNT;
  const canCompleteSignup = (isEmailValid: boolean) =>
    isEmailValid && state.isEmailChecked && state.isOtpVerified;

  // 개별 API 호출 함수들
  const checkEmailDuplicate = async (email: string) => {
    if (isTypePending(API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK)) return;

    setState((prev) => ({
      ...prev,
      isEmailChecking: true,
      email,
      error: null,
    }));

    try {
      await emailCheckMutation.mutateAsync(email);
    } catch {
      // Error is already handled in onError callback
    }
  };

  const requestOtp = async (email: string) => {
    if (isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_REQUEST)) return;
    if (!state.isEmailChecked) {
      await checkEmailDuplicate(email);
    }

    if (!canCompleteSignup(true) || isTypePending(API_REQUEST_TYPES.SIGNUP_COMPLETE)) return;
    try {
      await otpRequestMutation.mutateAsync(email);
    } catch {
      // Error is already handled in onError callback
    }
  };

  const resendOtp = async () => {
    if (!state.email || !canResendOtp) return;

    setState((prev) => ({ ...prev, isOtpRequesting: true }));
    try {
      await otpRequestMutation.mutateAsync(state.email);
    } catch {
      // Error is already handled in onError callback
    }
  };

  const verifyOtp = async (code: string) => {
    if (!state.email || !canVerifyOtp) return;

    setState((prev) => ({ ...prev, isOtpVerifying: true }));
    try {
      await otpVerifyMutation.mutateAsync({ email: state.email, code });
    } catch {
      // Error is already handled in onError callback
    }
  };

  const completeSignup = async (data: SignupFormValues) => {
    if (!canCompleteSignup || isTypePending(API_REQUEST_TYPES.SIGNUP_COMPLETE)) return;

    setState((prev) => ({ ...prev, isCompleting: true }));
    try {
      await signupCompleteMutation.mutateAsync({
        email: data.email,
        password1: data.password,
        password2: data.confirmPassword,
      });
    } catch {
      // Error is already handled in onError callback
    }
  };

  // UI 레벨 핸들러들 (SignupForm에서 사용)
  const handleSendOtp = async (emailValue: string, isEmailValid: boolean) => {
    if (!emailValue || !canSendOtp(isEmailValid)) return;
    await requestOtp(emailValue);
  };

  const handleResendOtp = async () => {
    await resendOtp();
  };

  const handleVerifyOtp = async (emailVerificationValue: string) => {
    if (!emailVerificationValue || !canVerifyOtp) return;

    const result = emailVerificationSchema.safeParse(emailVerificationValue);
    if (!result.success) return;

    await verifyOtp(emailVerificationValue);
  };

  const handleCompleteSignup = async (data: SignupFormValues, isEmailValid: boolean) => {
    if (!canCompleteSignup(isEmailValid)) return;
    await completeSignup(data);
  };

  // 유틸리티 함수들
  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  const resetForm = () => {
    setState(INITIAL_SIGNUP_STATE);
    emailCheckMutation.reset();
    otpRequestMutation.reset();
    otpVerifyMutation.reset();
    signupCompleteMutation.reset();
  };

  const closeResetModal = () => {
    setState((prev) => ({ ...prev, showResetModal: false }));
  };

  return {
    // 상태
    currentStep: state.currentStep,
    isEmailChecking: state.isEmailChecking,
    isOtpRequesting: state.isOtpRequesting,
    isOtpVerifying: state.isOtpVerifying,
    isCompleting: state.isCompleting,
    email: state.email,
    isEmailChecked: state.isEmailChecked,
    isOtpRequested: state.isOtpRequested,
    isOtpVerified: state.isOtpVerified,
    otpResendCount: state.otpResendCount,
    otpVerifyAttemptCount: state.otpVerifyAttemptCount,
    showOtpInput: state.showOtpInput,
    showResetModal: state.showResetModal,
    error: state.error,

    // 분리된 에러들
    emailError,
    otpError,
    signupError,
    getModalErrorType,

    // 유효성 검사 상태
    canSendOtp,
    canResendOtp,
    canVerifyOtp,
    canCompleteSignup,

    // 개별 액션 함수들
    checkEmailDuplicate,
    requestOtp,
    resendOtp,
    verifyOtp,
    completeSignup,

    // UI 레벨 핸들러들
    handleSendOtp,
    handleResendOtp,
    handleVerifyOtp,
    handleCompleteSignup,

    // 유틸리티 함수들
    clearError,
    resetForm,
    closeResetModal,
  };
};
