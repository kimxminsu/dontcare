import { getUserApi, refreshTokenApi } from '@/auth/services/authApi';
import { useAuthStore } from '@/auth/stores/authStore';
import type { User } from '@/auth/types/auth.api.types';

/**
 * 토큰 복원 유틸리티 (하이브리드 방식)
 *
 * @description
 * - 앱 초기화 시 httpOnly 쿠키에서 리프레시 토큰 확인
 * - 유효한 토큰이 있으면 새로운 액세스 토큰 발급
 * - 액세스 토큰은 메모리에, 리프레시 토큰은 쿠키에 저장
 * - 보안: httpOnly 쿠키로 XSS 공격 방어
 */

/**
 * 토큰 복원 결과 타입
 */
interface TokenRestoreResult {
  success: boolean;
  user?: User;
  error?: string;
}

/**
 * 앱 초기화 시 토큰 복원
 *
 * @returns Promise<TokenRestoreResult> - 복원 결과
 */
export const restoreAuthState = async (): Promise<TokenRestoreResult> => {
  try {
    // 쿠키의 리프레시 토큰으로 새로운 액세스 토큰 발급
    const tokenResponse = await refreshTokenApi({ refresh: '' });

    // 사용자 정보 가져오기
    const user = await getUserApi();
    const authStore = useAuthStore.getState();

    // 하이브리드 방식: 액세스 토큰은 메모리에, 리프레시 토큰은 쿠키에
    authStore.setUser(user);
    authStore.setAccessToken(tokenResponse.access);

    return {
      success: true,
      user,
    };
  } catch (error) {
    console.error('토큰 복원 실패:', error);

    return {
      success: false,
      error: error instanceof Error ? error.message : '토큰 복원 중 오류가 발생했습니다.',
    };
  }
};

/**
 * 토큰 복원 상태 확인
 *
 * @returns Promise<boolean> - 복원 가능 여부
 */
export const canRestoreAuth = async (): Promise<boolean> => {
  try {
    const response = await fetch('/auth/token/verify/', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
    });

    return response.ok;
  } catch {
    return false;
  }
};

/**
 * 토큰 복원 상태 초기화
 *
 * @description
 * - 메모리에서 사용자 정보 삭제
 * - 로그인 상태 초기화
 */
export const clearAuthState = (): void => {
  const authStore = useAuthStore.getState();
  authStore.clearAuth();
};
