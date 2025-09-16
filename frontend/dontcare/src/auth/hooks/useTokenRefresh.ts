import { useEffect, useCallback, useRef } from 'react';
import { useAuthStore } from '@/auth/stores/authStore';
import { refreshTokenApi } from '@/auth/services/authApi';

/**
 * 토큰 자동 갱신 훅 (하이브리드 방식)
 *
 * @description
 * - 액세스 토큰: 메모리 저장
 * - 리프레시 토큰: httpOnly 쿠키 저장
 * - 토큰 만료 전 자동 갱신
 * - 토큰 갱신 실패 시 자동 로그아웃
 */
export const useTokenRefresh = () => {
  const { isAuthenticated, getAccessToken, setAccessToken, clearAuth } = useAuthStore();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const refreshTokenRef = useRef<(() => Promise<void>) | null>(null);
  const setupRefreshTimerRef = useRef<(() => void) | null>(null);

  /**
   * 토큰 갱신 수행 (쿠키 기반)
   */
  const refreshToken = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      // 쿠키의 리프레시 토큰으로 새로운 액세스 토큰 발급
      const response = await refreshTokenApi({ refresh: '' }); // 빈 문자열 전달 (쿠키에서 관리)

      // 새로운 액세스 토큰을 메모리에 저장
      setAccessToken(response.access);

      // 새로운 토큰을 기반으로 재스케줄링
      setupRefreshTimerRef.current?.();
    } catch (error) {
      console.error('Token refresh failed:', error);
      // 토큰 갱신 실패 시 로그아웃 처리
      clearAuth();
      window.location.href = '/login';
    }
  }, [isAuthenticated, setAccessToken, clearAuth]);

  /**
   * 토큰 만료 시간 계산
   */
  const getTokenExpirationTime = useCallback((token: string): number => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000; // 밀리초로 변환
    } catch {
      return 0;
    }
  }, []);

  /**
   * 다음 토큰 갱신 시간 계산 (만료 5분 전)
   */
  const getNextRefreshTime = useCallback(
    (token: string): number => {
      const expirationTime = getTokenExpirationTime(token);
      const refreshTime = expirationTime - 5 * 60 * 1000; // 5분 전
      return Math.max(refreshTime, Date.now() + 1000); // 최소 1초 후
    },
    [getTokenExpirationTime],
  );

  /**
   * 토큰 갱신 타이머 설정
   */
  const setupRefreshTimer = useCallback(() => {
    const accessToken = getAccessToken();
    if (!accessToken) return;

    const nextRefreshTime = getNextRefreshTime(accessToken);
    const timeUntilRefresh = nextRefreshTime - Date.now();

    // 새로운 타이머를 설정하기 전에 기존 타이머 정리
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (timeUntilRefresh > 0) {
      // 브라우저 최대 지연 시간으로 제한 (~24.8일)
      const delay = Math.min(timeUntilRefresh, 2_147_483_647);
      timerRef.current = setTimeout(() => {
        refreshTokenRef.current?.();
      }, delay);
    } else {
      // 이미 만료되었거나 곧 만료될 예정인 경우 즉시 갱신
      refreshTokenRef.current?.();
    }
  }, [getAccessToken, getNextRefreshTime]);

  /**
   * 컴포넌트 마운트 시 토큰 상태 확인 및 갱신 타이머 설정
   */
  // 함수 참조 설정
  refreshTokenRef.current = refreshToken;
  setupRefreshTimerRef.current = setupRefreshTimer;

  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    setupRefreshTimer();
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isAuthenticated, setupRefreshTimer]);

  /**
   * 페이지 가시성 변경 시 토큰 상태 확인
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        // 페이지가 다시 보이게 되었을 때 토큰 유효성 확인
        const accessToken = getAccessToken();
        if (!accessToken) return;
        // 토큰 유효성 검사 (JWT 디코딩)
        const isTokenValid = () => {
          try {
            const payload = JSON.parse(atob(accessToken.split('.')[1]));
            const now = Math.floor(Date.now() / 1000);
            const leewaySec = 30;
            return payload.exp - leewaySec > now;
          } catch {
            return false;
          }
        };

        if (!isTokenValid()) {
          refreshTokenRef.current?.();
        } else {
          // 탭이 일시 중단되었을 때 타이머를 다시 설정
          setupRefreshTimerRef.current?.();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, getAccessToken]);

  return {
    refreshToken,
    isTokenValid: () => {
      const accessToken = getAccessToken();
      if (!accessToken) return false;
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        const now = Math.floor(Date.now() / 1000);
        const leewaySec = 30;
        return payload.exp - leewaySec > now;
      } catch {
        return false;
      }
    },
  };
};
