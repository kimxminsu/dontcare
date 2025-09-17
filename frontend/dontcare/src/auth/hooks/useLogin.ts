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
      console.log('🔐 [LOGIN] 로그인 성공:', {
        hasAccessToken: !!data.access,
        hasRefreshToken: !!data.refresh,
        refreshTokenValue: data.refresh, // API 가이드에 따르면 빈 값 (httpOnly 쿠키에 저장)
        hasUser: !!data.user,
        userEmail: data.user?.email,
        tokenLength: data.access?.length || 0,
        cookies: document.cookie, // 쿠키 상태 확인
      });

      // API 가이드: refresh token은 httpOnly 쿠키에 자동 저장됨 (응답에서는 빈 값)
      // 로그인 응답에 이미 user 정보가 포함되어 있음
      // 메모리 기반 스토어에 저장 (localStorage 사용 안함)
      setAuth(data, data.user);

      console.log('🔐 [LOGIN] AuthStore에 토큰 저장 완료 (refresh token은 httpOnly 쿠키에 저장됨)');

      // 홈페이지로 리다이렉트
      console.log('🔐 [LOGIN] 홈페이지로 리다이렉트 시작');
      navigate('/home');
    },
    onError: () => {
      // 에러는 LoginForm에서 처리됨 (UI에 표시)
    },
  });
};
