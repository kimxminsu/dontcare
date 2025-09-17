import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/auth/stores/authStore';
import { getUserApi } from '@/auth/services/authApi';
import { tokenManager } from '@/auth/utils/tokenManager';

/**
 * 인증 초기화 상태
 */
interface AuthInitializationState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * 앱 시작 시 인증 상태 초기화 훅
 *
 * @description
 * - httpOnly 쿠키의 refresh token으로 access token 복구
 * - 복구된 토큰으로 사용자 정보 조회
 * - 초기화 완료 상태 관리
 */
export const useAuthInitialization = () => {
  const { setUser, clearAuth, isAuthenticated } = useAuthStore();
  const [state, setState] = useState<AuthInitializationState>({
    isInitialized: false,
    isLoading: true,
    error: null,
  });
  const [initializationAttempted, setInitializationAttempted] = useState(false);

  /**
   * 토큰 복구 및 사용자 정보 조회
   */
  const initializeAuth = useCallback(async () => {
    console.log('🔄 [AUTH_INIT] 인증 초기화 시작:', {
      initializationAttempted,
      isAuthenticated,
      hasRefreshToken: !!useAuthStore.getState().getRefreshToken(),
    });

    // 이미 초기화를 시도했거나 인증된 상태라면 중복 실행 방지
    if (initializationAttempted || isAuthenticated) {
      console.log('🔄 [AUTH_INIT] 초기화 스킵 (이미 시도했거나 인증됨)');
      return;
    }

    setInitializationAttempted(true);
    console.log('🔄 [AUTH_INIT] 초기화 시도 플래그 설정');

    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      console.log('🔄 [AUTH_INIT] 로딩 상태 설정');

      // 1. httpOnly 쿠키의 refresh token으로 access token 발급 시도
      console.log('🔄 [AUTH_INIT] 토큰 갱신 시도 시작');
      await tokenManager.refreshAccessToken();
      console.log('🔄 [AUTH_INIT] 토큰 갱신 성공');

      // 2. 사용자 정보 조회
      console.log('🔄 [AUTH_INIT] 사용자 정보 조회 시작');
      const user = await getUserApi();
      console.log('🔄 [AUTH_INIT] 사용자 정보 조회 성공:', {
        hasUser: !!user,
        userEmail: user?.email,
      });
      setUser(user);

      setState({
        isInitialized: true,
        isLoading: false,
        error: null,
      });
      console.log('🔄 [AUTH_INIT] 인증 초기화 완료');
    } catch (error) {
      // 모든 초기화 실패를 정상적인 "로그인 필요" 상태로 처리
      // refresh token이 없거나 만료된 경우, 네트워크 오류 등 모든 경우
      console.warn('🔄 [AUTH_INIT] 인증 초기화 실패:', error);
      clearAuth();
      setState({
        isInitialized: true,
        isLoading: false,
        error: null,
      });
      console.log('🔄 [AUTH_INIT] 초기화 실패 후 상태 정리 완료');
    }
  }, [setUser, clearAuth, initializationAttempted, isAuthenticated]);

  /**
   * 컴포넌트 마운트 시 초기화 실행
   */
  useEffect(() => {
    console.log('🔄 [AUTH_INIT] useEffect 실행:', {
      isAuthenticated,
      initializationAttempted,
    });

    // 이미 인증된 상태라면 초기화 스킵
    if (isAuthenticated) {
      console.log('🔄 [AUTH_INIT] 이미 인증됨, 초기화 스킵');
      setState({
        isInitialized: true,
        isLoading: false,
        error: null,
      });
      return;
    }

    console.log('🔄 [AUTH_INIT] initializeAuth 호출');
    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initializeAuth]); // isAuthenticated 의존성 제거하여 불필요한 재실행 방지

  /**
   * 재시도 함수
   */
  const retry = useCallback(() => {
    if (!state.isLoading) {
      setInitializationAttempted(false); // 재시도 시 플래그 리셋
      initializeAuth();
    }
  }, [initializeAuth, state.isLoading]);

  return {
    ...state,
    retry,
  };
};
