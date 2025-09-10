import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/shared/lib/queryClient';

interface QueryProviderProps {
  children: React.ReactNode;
}

/**
 * TanStack Query Provider 컴포넌트
 *
 * @description
 * - QueryClientProvider로 앱 전체에 QueryClient 제공
 * - 개발 환경에서만 DevTools 활성화
 * - 프로덕션 환경에서는 DevTools 비활성화
 */
export function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* 개발 환경에서만 DevTools 활성화 */}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
