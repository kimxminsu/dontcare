import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';
import type { UseSignupReturn, SignupState } from '@/auth/types/auth.types';
import { PasswordResetError } from '@/auth/types/auth.types';
import { signupMutationOptions } from '@/shared/lib/mutationOptions';
import { useApiRequestStore, API_REQUEST_TYPES } from '@/shared/stores/apiRequestStore';
import { INITIAL_SIGNUP_STATE } from '@/auth/constants/auth.states';

export const useSignup = (): UseSignupReturn => {
  const [state, setState] = useState<SignupState>(INITIAL_SIGNUP_STATE);
  const { isTypePending } = useApiRequestStore();

  // 이메일 중복 체크 뮤테이션
  const emailCheckMutation = useMutation({
    ...signupMutationOptions.emailCheck(''),
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isEmailChecking: false,
        currentStep: 'otp-request',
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
    ...signupMutationOptions.otpRequest(''),
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isOtpRequesting: false,
        currentStep: 'otp-verify',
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
    ...signupMutationOptions.otpVerify('', ''),
    onSuccess: () => {
      setState((prev) => ({
        ...prev,
        isOtpVerifying: false,
        currentStep: 'complete',
        isOtpVerified: true,
        error: null,
      }));
    },
    onError: (error: PasswordResetError) => {
      setState((prev) => ({
        ...prev,
        isOtpVerifying: false,
        error: error.message,
      }));
    },
  });

  // 회원가입 완료 뮤테이션
  const signupCompleteMutation = useMutation({
    ...signupMutationOptions.complete(''),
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
      }));
    },
  });

  // 회원가입 처리 함수 - React 19에서는 React Compiler가 자동으로 최적화
  const handleSignup = async (data: SignupFormValues) => {
    // 중복 요청 방지 체크
    if (
      isTypePending(API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK) ||
      isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_REQUEST) ||
      isTypePending(API_REQUEST_TYPES.SIGNUP_OTP_VERIFY) ||
      isTypePending(API_REQUEST_TYPES.SIGNUP_COMPLETE)
    ) {
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        email: data.email,
      }));

      // 1. 이메일 중복 체크
      setState((prev) => ({ ...prev, isEmailChecking: true }));
      await emailCheckMutation.mutateAsync(data.email);

      // 2. OTP 요청
      setState((prev) => ({ ...prev, isOtpRequesting: true }));
      await otpRequestMutation.mutateAsync(data.email);

      // 3. OTP 검증
      setState((prev) => ({ ...prev, isOtpVerifying: true }));
      await otpVerifyMutation.mutateAsync({
        email: data.email,
        code: data.emailVerification,
      });

      // 4. 회원가입 완료
      setState((prev) => ({ ...prev, isCompleting: true }));
      await signupCompleteMutation.mutateAsync({
        email: data.email,
        password1: data.password,
        password2: data.confirmPassword,
      });
    } catch (error) {
      // 에러는 각 뮤테이션의 onError에서 처리됨
      console.error('Signup error:', error);
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // 에러 클리어 함수
  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  // 상태 리셋 함수
  const reset = () => {
    setState(INITIAL_SIGNUP_STATE);
    emailCheckMutation.reset();
    otpRequestMutation.reset();
    otpVerifyMutation.reset();
    signupCompleteMutation.reset();
  };

  return {
    // 상태
    currentStep: state.currentStep,
    isLoading: state.isLoading,
    isEmailChecking: state.isEmailChecking,
    isOtpRequesting: state.isOtpRequesting,
    isOtpVerifying: state.isOtpVerifying,
    isCompleting: state.isCompleting,
    error: state.error,
    email: state.email,
    isEmailVerified: state.isEmailVerified,
    isOtpVerified: state.isOtpVerified,

    // 액션 함수들
    handleSignup,
    clearError,
    reset,
  };
};
