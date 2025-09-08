import { atom } from 'jotai';
import type { AuthState, User } from '@/auth/types/auth.types';

// 사용자 정보 atom
export const userAtom = atom<User | null>(null);

// 인증 상태 atom
export const isAuthenticatedAtom = atom<boolean>(false);

// 로딩 상태 atom
export const isLoadingAtom = atom<boolean>(false);

// 통합된 인증 상태 atom (읽기 전용)
export const authStateAtom = atom<AuthState>((get) => ({
  user: get(userAtom),
  isAuthenticated: get(isAuthenticatedAtom),
  isLoading: get(isLoadingAtom),
}));

// 로그인 액션 atom (쓰기 전용)
export const loginAtom = atom(null, (get, set, user: User) => {
  set(userAtom, user);
  set(isAuthenticatedAtom, true);
  set(isLoadingAtom, false);
});

// 로그아웃 액션 atom (쓰기 전용)
export const logoutAtom = atom(null, (get, set) => {
  set(userAtom, null);
  set(isAuthenticatedAtom, false);
  set(isLoadingAtom, false);

  // 로컬스토리지에서 토큰 제거
  localStorage.removeItem('auth_token');
  localStorage.removeItem('refresh_token');
});

// 로딩 시작 액션 atom (쓰기 전용)
export const setLoadingAtom = atom(null, (get, set, isLoading: boolean) => {
  set(isLoadingAtom, isLoading);
});
