import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutApi } from '@/auth/services/authApi';
import { useAuthStore } from '@/auth/stores/authStore';
import type { ApiRequestStatus } from '@/auth/types/auth.api.types';

interface UseLogoutReturn {
  logout: () => Promise<void>;
  isLoading: boolean;
  status: ApiRequestStatus;
  error: string | null;
}

export function useLogout(): UseLogoutReturn {
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<ApiRequestStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    setStatus('loading');
    setError(null);

    try {
      // 쿠키 기반 인증에서는 서버에 로그아웃 요청
      // 서버에서 httpOnly 쿠키 삭제 처리
      // LogoutRequest 타입에 맞춰 빈 문자열 전달 (서버에서 쿠키로 토큰 관리)
      await logoutApi({ refresh: '' });

      // 성공 시 메모리에서 사용자 정보 정리
      clearAuth();
      setStatus('success');

      // 로그인 페이지로 리다이렉트
      navigate('/login');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '로그아웃 중 오류가 발생했습니다.';
      setError(errorMessage);
      setStatus('error');

      // 에러가 발생해도 로컬에서는 로그아웃 처리
      clearAuth();
      navigate('/login');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    logout,
    isLoading,
    status,
    error,
  };
}
