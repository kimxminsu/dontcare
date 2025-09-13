import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '@/auth/services/authApi';
import { useAuthStore } from '@/auth/stores/authStore';
import type { LoginRequest, TokenResponse, User } from '@/auth/types/auth.api.types';

/**
 * 로그인 커스텀 훅
 *
 * @description
 * - TanStack Query의 useMutation을 사용한 로그인 로직
 * - 로딩, 에러, 성공 상태를 자동으로 관리
 * - 타입 안전한 API 호출
 */
export const useLogin = () => {
  const navigate = useNavigate();
  const { login: setAuth } = useAuthStore();

  return useMutation<TokenResponse, Error, LoginRequest>({
    mutationFn: loginApi,
    onSuccess: (data) => {
      // 성공 시 Zustand 스토어에 저장 (자동으로 localStorage에 persist됨)
      console.log('Login successful:', data);

      // TODO: 실제로는 getUserApi()를 호출해서 사용자 정보를 가져와야 함
      // 현재는 임시로 빈 사용자 객체 사용
      const user: User = {
        pk: 0, // 임시 값
        email: '', // 임시 값
        name: '', // 임시 값
        first_name: '', // 임시 값
        last_name: '', // 임시 값
      };

      // Zustand 스토어 업데이트 (자동으로 localStorage에 저장됨)
      setAuth(data, user);

      // 홈페이지로 리다이렉트
      navigate('/home');
    },
    onError: (error) => {
      // 에러 처리 로직
      console.error('Login failed:', error);

      // 에러는 LoginForm에서 처리됨 (UI에 표시)
    },
  });
};
