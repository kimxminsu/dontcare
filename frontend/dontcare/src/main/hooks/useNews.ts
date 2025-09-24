// src/main/hooks/useNews.ts
import { useCallback, useEffect, useState } from 'react';
import type { NewsItem } from '@/main/types/main.types';
import { NEWS_API_URL, getJson } from '@/main/lib/newsApiClient';
import { adaptNewsResponse } from '@/main/lib/newsAdapter';

type RawNews = {
  id?: string | number;
  title?: string;
  description?: string | null;
  pub_date?: string;
  publication_date?: string;
  publisher?: string;
  original_link?: string;
  link?: string;
  url?: string;
  image_url?: string | null;
  image?: string | null;
  thumbnail?: string | null;
};

type NewsApiResponse = {
  success?: boolean;
  items?: RawNews[];
};

type UseNewsOptions = {
  autoRefreshMs?: number; // 예: 60_000
};

export function useNews(options: UseNewsOptions = {}) {
  const { autoRefreshMs } = options;
  const [data, setData] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const raw = await getJson<NewsApiResponse>(NEWS_API_URL);
      // Django: { success, items } 가정
      if (!raw?.items || !Array.isArray(raw.items)) {
        throw new Error('No news data available from the API');
      }
      setData(adaptNewsResponse(raw));
    } catch (e: unknown) {
      const msg =
        e instanceof Error && e.name === 'TypeError' && e.message.includes('fetch')
          ? 'CORS/Network error: backend 연결 불가'
          : e instanceof Error
            ? e.message
            : 'Unknown error';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // 초기 로드
  useEffect(() => {
    refresh();
  }, [refresh]);

  // 옵션에 따라 자동 새로고침
  useEffect(() => {
    if (!autoRefreshMs) return;
    const id = setInterval(refresh, autoRefreshMs);
    return () => clearInterval(id);
  }, [autoRefreshMs, refresh]);

  return { data, loading, error, refresh };
}
