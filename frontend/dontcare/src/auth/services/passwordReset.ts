import type { PasswordResetFormValues } from '@/auth/schemas/auth.schemas';
import { AUTH_API_MESSAGES } from '@/auth/constants/auth.apiMessages';
import { PasswordResetError } from '@/auth/types/auth.types';
import { authApiClient } from '@/auth/services/apiClient';

// 이메일 인증번호 전송
export const sendVerificationCode = async (email: string): Promise<void> => {
  try {
    await authApiClient.sendVerificationCode(email);
  } catch (err: unknown) {
    if (err instanceof PasswordResetError) {
      throw err;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new PasswordResetError(AUTH_API_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
    }
    throw new PasswordResetError(
      AUTH_API_MESSAGES.SEND_VERIFICATION_CODE_FAILED,
      'SEND_VERIFICATION_CODE_FAILED',
    );
  }
};

// 비밀번호 재생성
export const resetPassword = async (data: PasswordResetFormValues): Promise<void> => {
  try {
    await authApiClient.resetPassword(data);
  } catch (err: unknown) {
    if (err instanceof PasswordResetError) {
      throw err;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new PasswordResetError(AUTH_API_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
    }
    throw new PasswordResetError(AUTH_API_MESSAGES.RESET_PASSWORD_FAILED, 'RESET_PASSWORD_FAILED');
  }
};

// 에러 메시지 매핑
export const getErrorMessage = (error: PasswordResetError | Error): string => {
  if (error instanceof PasswordResetError) {
    switch (error.code) {
      case 'SEND_VERIFICATION_CODE_FAILED':
        return AUTH_API_MESSAGES.SEND_VERIFICATION_CODE_FAILED_DETAILED;
      case 'RESET_PASSWORD_FAILED':
        return AUTH_API_MESSAGES.RESET_PASSWORD_FAILED_DETAILED;
      case 'NETWORK_ERROR':
        return AUTH_API_MESSAGES.NETWORK_ERROR;
      default:
        return AUTH_API_MESSAGES.UNKNOWN_ERROR;
    }
  }
  return AUTH_API_MESSAGES.UNKNOWN_ERROR;
};
