import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '@/auth/services/authApi';
import { useAuthStore } from '@/auth/stores/authStore';
import type { LoginRequest, TokenResponse } from '@/auth/types/auth.api.types';

/**
 * 로그인 커스텀 훅
 *
 * @description
 * - TanStack Query의 useMutation을 사용한 로그인 로직
 * - 로딩, 에러, 성공 상태를 자동으로 관리
 * - 타입 안전한 API 호출
 * - useMutation이 자동으로 중복 요청을 방지
 */
export const useLogin = () => {
  const navigate = useNavigate();
  const { login: setAuth } = useAuthStore();

  return useMutation<TokenResponse, Error, LoginRequest>({
    mutationKey: ['auth', 'login'],
    retry: false,
    mutationFn: loginApi,
    onSuccess: (data) => {
      // 하이브리드 방식: 액세스 토큰은 메모리에, 리프레시 토큰은 httpOnly 쿠키에
      setAuth(data, data.user);

      // 홈페이지로 리다이렉트
      navigate('/home');
    },
    onError: () => {
      // 에러는 LoginForm에서 처리됨 (UI에 표시)
    },
  });
};
