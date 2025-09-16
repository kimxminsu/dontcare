import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from '@/shared/components/Layout';
import { useTokenRefresh } from '@/auth/hooks/useTokenRefresh';
import { restoreAuthState } from '@/auth/utils/tokenRestore';

function App() {
  const [isInitializing, setIsInitializing] = useState(true);

  // 앱 초기화 시 토큰 복원
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await restoreAuthState();
      } catch (error) {
        console.error('앱 초기화 중 오류:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, []);

  // 토큰 자동 갱신 활성화
  useTokenRefresh();

  // 초기화 중일 때 로딩 표시
  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-white"></div>
          <p className="mt-4 text-white/80">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export { App };
