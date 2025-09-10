import { QueryClient } from '@tanstack/react-query';

/**
 * TanStack Query 클라이언트 설정
 *
 * @description
 * - staleTime: 60초로 설정하여 SSR 환경에서 즉시 refetch 방지
 * - gcTime: 24시간으로 설정하여 캐시 유지 시간 연장
 * - retry: 기본값 3회로 설정
 * - refetchOnWindowFocus: false로 설정하여 윈도우 포커스 시 자동 refetch 비활성화
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // SSR 환경에서 즉시 refetch 방지
      staleTime: 60 * 1000, // 60초
      // 캐시 유지 시간 (garbage collection time)
      gcTime: 1000 * 60 * 60 * 24, // 24시간
      // 재시도 횟수
      retry: 3,
      // 윈도우 포커스 시 자동 refetch 비활성화
      refetchOnWindowFocus: false,
      // 네트워크 재연결 시 자동 refetch 활성화
      refetchOnReconnect: true,
      // 마운트 시 자동 refetch 활성화
      refetchOnMount: true,
    },
    mutations: {
      // 뮤테이션 재시도 횟수
      retry: 1,
    },
  },
});
