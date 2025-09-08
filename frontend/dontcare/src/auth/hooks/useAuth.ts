import { useAtomValue, useSetAtom } from 'jotai';
import { authStateAtom, loginAtom, logoutAtom, setLoadingAtom } from '@/auth/stores/auth.store';
import type { LoginFormData, SignupFormData, User } from '@/auth/types/auth.types';

export function useAuth() {
  const authState = useAtomValue(authStateAtom);
  const setLogin = useSetAtom(loginAtom);
  const setLogout = useSetAtom(logoutAtom);
  const setLoading = useSetAtom(setLoadingAtom);

  const login = async (credentials: LoginFormData): Promise<void> => {
    try {
      setLoading(true);

      // TODO: 실제 API 호출로 교체
      // const response = await authApi.login(credentials);

      // 임시 목 데이터
      await new Promise((resolve) => setTimeout(resolve, 1000)); // 로딩 시뮬레이션

      const mockUser: User = {
        id: '1',
        name: '홍길동',
        email: credentials.email,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 토큰 저장 (실제로는 API 응답에서 받아와야 함)
      localStorage.setItem('auth_token', 'mock_token');
      localStorage.setItem('refresh_token', 'mock_refresh_token');

      // 상태 업데이트
      setLogin(mockUser);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signup = async (userData: SignupFormData): Promise<void> => {
    try {
      setLoading(true);

      // TODO: 실제 API 호출로 교체
      // const response = await authApi.signup(userData);

      // 임시 목 데이터
      await new Promise((resolve) => setTimeout(resolve, 1500)); // 로딩 시뮬레이션

      const mockUser: User = {
        id: '2',
        name: userData.name,
        email: userData.email,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 토큰 저장
      localStorage.setItem('auth_token', 'mock_token');
      localStorage.setItem('refresh_token', 'mock_refresh_token');

      // 상태 업데이트
      setLogin(mockUser);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const resetPassword = async (): Promise<void> => {
    try {
      setLoading(true);

      // TODO: 실제 API 호출로 교체
      // await authApi.resetPassword({ email });

      // 임시 지연
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = (): void => {
    setLogout();
  };

  const initializeAuth = async (): Promise<void> => {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      return;
    }

    try {
      setLoading(true);

      // TODO: 토큰으로 사용자 정보 가져오기
      // const user = await authApi.getCurrentUser();

      // 임시 목 데이터
      const mockUser: User = {
        id: '1',
        name: '홍길동',
        email: 'user@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setLogin(mockUser);
    } catch {
      // 토큰이 유효하지 않은 경우 제거
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      setLoading(false);
    }
  };

  return {
    // 상태
    ...authState,

    // 액션
    login,
    signup,
    resetPassword,
    logout,
    initializeAuth,
  };
}
