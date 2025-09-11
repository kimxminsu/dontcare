import { mutationOptions } from '@tanstack/react-query';
import { useApiRequestStore } from '@/shared/stores/apiRequestStore';
import { API_REQUEST_TYPES, type ApiRequestType } from '@/auth/constants/auth.config';

/**
 * API 요청 타입별 mutationKey 생성 헬퍼
 */
export const createMutationKey = (type: ApiRequestType, ...params: unknown[]) => {
  return [type, ...params] as const;
};

/**
 * 중복 방지가 적용된 mutationOptions 생성 헬퍼
 *
 * @description
 * - mutationKey를 통한 중복 방지
 * - 전역 상태 관리와 연동
 * - 타입 안전성 보장
 */
export const createApiMutationOptions = <TData, TVariables>(
  type: ApiRequestType,
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    /** 추가 mutationKey 파라미터 */
    keyParams?: unknown[];
    /** 요청 시작 시 호출될 콜백 */
    onRequestStart?: (variables: TVariables) => void;
    /** 요청 완료 시 호출될 콜백 */
    onRequestComplete?: (variables: TVariables) => void;
  },
) => {
  const { keyParams = [], onRequestStart, onRequestComplete } = options || {};

  return mutationOptions({
    mutationKey: createMutationKey(type, ...keyParams),
    mutationFn: async (variables: TVariables) => {
      const requestId = `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // 전역 상태에 요청 시작 등록
      useApiRequestStore.getState().startRequest(requestId, type);

      try {
        onRequestStart?.(variables);
        const result = await mutationFn(variables);
        return result;
      } finally {
        // 전역 상태에서 요청 완료 처리
        useApiRequestStore.getState().completeRequest(requestId);
        onRequestComplete?.(variables);
      }
    },
    // 중복 요청 방지를 위한 설정
    networkMode: 'online',
    retry: 1,
  });
};

/**
 * 회원가입 관련 mutationOptions 생성 헬퍼들
 */
export const signupMutationOptions = {
  emailCheck: (email: string) =>
    createApiMutationOptions(
      API_REQUEST_TYPES.SIGNUP_EMAIL_CHECK,
      async (variables: string) => {
        const { authApiClient } = await import('@/auth/services/apiClient');
        return authApiClient.checkEmailDuplicate(variables);
      },
      { keyParams: [email] },
    ),

  otpRequest: (email: string) =>
    createApiMutationOptions(
      API_REQUEST_TYPES.SIGNUP_OTP_REQUEST,
      async (variables: string) => {
        const { authApiClient } = await import('@/auth/services/apiClient');
        return authApiClient.requestSignupOtp(variables);
      },
      { keyParams: [email] },
    ),

  otpVerify: (email: string, code: string) =>
    createApiMutationOptions(
      API_REQUEST_TYPES.SIGNUP_OTP_VERIFY,
      async ({ email, code }: { email: string; code: string }) => {
        const { authApiClient } = await import('@/auth/services/apiClient');
        return authApiClient.verifySignupOtp(email, code);
      },
      { keyParams: [email, code] },
    ),

  complete: (email: string) =>
    createApiMutationOptions(
      API_REQUEST_TYPES.SIGNUP_COMPLETE,
      async ({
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
      { keyParams: [email] },
    ),
};
