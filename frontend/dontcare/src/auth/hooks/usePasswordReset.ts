import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  passwordResetStep1Schema,
  passwordResetStep2Schema,
  type PasswordResetStep1Values,
  type PasswordResetStep2Values,
  type PasswordResetFormValues,
} from '@/auth/schemas/auth.schemas';
import {
  sendVerificationCode,
  resetPassword,
  getErrorMessage,
} from '@/auth/services/passwordReset';
import { PasswordResetError } from '@/auth/types/auth.types';
import { AUTH_API_MESSAGES } from '@/auth/constants/auth.apiMessages';
import type { PasswordResetState, UsePasswordResetReturn } from '@/auth/types/auth.types';

export const usePasswordReset = (): UsePasswordResetReturn => {
  // 상태 관리
  const [state, setState] = useState<PasswordResetState>({
    currentStep: 1,
    step1Data: null,
    isLoading: false,
    isVerificationCodeLoading: false,
    error: null,
  });

  // 폼 설정
  const step1Form = useForm<PasswordResetStep1Values>({
    resolver: zodResolver(passwordResetStep1Schema),
    mode: 'onChange',
  });

  const step2Form = useForm<PasswordResetStep2Values>({
    resolver: zodResolver(passwordResetStep2Schema),
    mode: 'onChange',
  });

  // 에러 클리어 함수
  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  // 1단계 제출 처리
  const handleStep1Submit = async (data: PasswordResetStep1Values) => {
    setState((prev) => ({ ...prev, isVerificationCodeLoading: true, error: null }));

    try {
      await sendVerificationCode(data.email);

      setState((prev) => ({
        ...prev,
        step1Data: data,
        currentStep: 2,
        isVerificationCodeLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof PasswordResetError
          ? getErrorMessage(error)
          : AUTH_API_MESSAGES.VERIFICATION_CODE_SEND_ERROR;

      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isVerificationCodeLoading: false,
      }));
    }
  };

  // 2단계 제출 처리
  const handleStep2Submit = async (data: PasswordResetStep2Values) => {
    if (!state.step1Data) {
      setState((prev) => ({
        ...prev,
        error: AUTH_API_MESSAGES.EMAIL_VERIFICATION_INFO_MISSING,
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const resetData: PasswordResetFormValues = {
        ...state.step1Data,
        ...data,
      };

      await resetPassword(resetData);

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof PasswordResetError
          ? getErrorMessage(error)
          : AUTH_API_MESSAGES.PASSWORD_RESET_ERROR;

      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
    }
  };

  // 1단계로 돌아가기
  const handleBackToStep1 = () => {
    setState((prev) => ({
      ...prev,
      currentStep: 1,
      error: null,
    }));
    step2Form.reset();
  };

  // 인증번호 재전송
  const handleResendVerificationCode = async () => {
    if (!state.step1Data?.email) {
      setState((prev) => ({
        ...prev,
        error: AUTH_API_MESSAGES.EMAIL_INFO_MISSING,
      }));
      return;
    }

    setState((prev) => ({ ...prev, isVerificationCodeLoading: true, error: null }));

    try {
      await sendVerificationCode(state.step1Data.email);

      setState((prev) => ({
        ...prev,
        isVerificationCodeLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof PasswordResetError
          ? getErrorMessage(error)
          : AUTH_API_MESSAGES.VERIFICATION_CODE_RESEND_ERROR;

      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isVerificationCodeLoading: false,
      }));
    }
  };

  return {
    // 상태
    currentStep: state.currentStep,
    step1Data: state.step1Data,
    isLoading: state.isLoading,
    isVerificationCodeLoading: state.isVerificationCodeLoading,
    error: state.error,

    // 폼 관련
    step1Form,
    step2Form,

    // 액션 함수들
    handleStep1Submit,
    handleStep2Submit,
    handleBackToStep1,
    handleResendVerificationCode,
    clearError,
  };
};
