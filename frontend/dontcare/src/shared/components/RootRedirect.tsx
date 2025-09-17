import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/auth/stores/authStore';

/**
 * 루트 경로 리다이렉트 컴포넌트
 *
 * @description
 * - '/' 경로 접근 시 인증 상태에 따라 적절한 페이지로 리다이렉트
 * - 인증된 사용자: /home으로 리다이렉트
 * - 미인증 사용자: /onboarding으로 리다이렉트
 * - 로그인 후 복귀를 위한 state 정보 처리
 */
export const RootRedirect = () => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  console.log('🏠 [ROOT_REDIRECT] 렌더링:', {
    isAuthenticated,
    hasUser: !!user,
    userEmail: user?.email,
    fromPath: location.state?.from,
    cookies: document.cookie, // 쿠키 상태 확인
  });

  useEffect(() => {
    console.log('🏠 [ROOT_REDIRECT] Auth status 변경:', { isAuthenticated, hasUser: !!user });
  }, [isAuthenticated, user]);

  // 로그인 후 돌아갈 페이지가 state에 있는 경우 해당 페이지로 리다이렉트
  const fromPath = location.state?.from;
  if (isAuthenticated && user && typeof fromPath === 'string' && fromPath.trim()) {
    console.log('🏠 [ROOT_REDIRECT] 원래 페이지로 리다이렉트:', fromPath);
    return <Navigate to={fromPath} replace />;
  }

  // 인증된 사용자는 홈으로, 미인증 사용자는 온보딩으로
  const redirectTo = isAuthenticated && user ? '/home' : '/onboarding';

  console.log('🏠 [ROOT_REDIRECT] 최종 리다이렉트:', {
    redirectTo,
    reason: isAuthenticated && user ? 'authenticated' : 'not_authenticated',
  });

  return <Navigate to={redirectTo} replace />;
};
