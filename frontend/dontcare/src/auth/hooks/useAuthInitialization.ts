import { useEffect, useState, useCallback, useRef } from 'react';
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
  const [state, setState] = useState<AuthInitializationState>({
    isInitialized: false,
    isLoading: true,
    error: null,
  });
  const [, setInitializationAttempted] = useState(false);
  const isInitializingRef = useRef(false);

  /**
   * 재시도 함수
   */
  const retry = useCallback(() => {
    if (!state.isLoading && !isInitializingRef.current) {
      setInitializationAttempted(false); // 재시도 시 플래그 리셋
      isInitializingRef.current = false;
    }
  }, [state.isLoading]);

  /**
   * 컴포넌트 마운트 시 초기화 실행 (한 번만)
   */
  useEffect(() => {
    // 이미 초기화 중이거나 완료된 경우 스킵
    if (isInitializingRef.current) {
      return;
    }

    console.log('🔄 [AUTH_INIT] useEffect 실행 - 초기화 시작');

    // 초기화 시작
    const initializeAuth = async () => {
      const currentState = useAuthStore.getState();
      const currentIsAuthenticated = currentState.isAuthenticated;
      const currentHasRefreshToken = !!currentState.getRefreshToken();

      // 이미 인증된 상태라면 초기화 스킵
      if (currentIsAuthenticated) {
        console.log('🔄 [AUTH_INIT] 이미 인증됨, 초기화 스킵');
        setState({
          isInitialized: true,
          isLoading: false,
          error: null,
        });
        setInitializationAttempted(true);
        return;
      }

      console.log('🔄 [AUTH_INIT] 인증 초기화 시작:', {
        isAuthenticated: currentIsAuthenticated,
        hasRefreshToken: currentHasRefreshToken,
      });

      isInitializingRef.current = true;
      setInitializationAttempted(true);

      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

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

        // 직접 store 액션 호출
        useAuthStore.getState().setUser(user);

        setState({
          isInitialized: true,
          isLoading: false,
          error: null,
        });
        console.log('🔄 [AUTH_INIT] 인증 초기화 완료');
      } catch (error) {
        // 모든 초기화 실패를 정상적인 "로그인 필요" 상태로 처리
        console.warn('🔄 [AUTH_INIT] 인증 초기화 실패:', error);
        useAuthStore.getState().clearAuth();
        setState({
          isInitialized: true,
          isLoading: false,
          error: null,
        });
        console.log('🔄 [AUTH_INIT] 초기화 실패 후 상태 정리 완료');
      } finally {
        isInitializingRef.current = false;
      }
    };

    initializeAuth();
  }, []); // 빈 의존성 배열로 마운트 시에만 실행

  return {
    ...state,
    retry,
  };
};
