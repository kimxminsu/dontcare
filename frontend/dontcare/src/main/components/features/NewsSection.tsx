// src/main/components/NewsSection.tsx
import { useCallback } from 'react';
import type { NewsItem } from '@/main/types/main.types';
import { useNews } from '@/main/hooks/useNews';

export function NewsSection() {
  const { data: news, loading, error, refresh } = useNews({ autoRefreshMs: 60_000 });

  const askAboutNews = useCallback((headline: string) => {
    const input = document.getElementById('messageInput') as HTMLTextAreaElement | null;
    if (!input) return;
    input.value = `다음 기사, 자세히 알려줘: ${headline}`;
    input.focus();
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 200) + 'px';
  }, []);

  const getImpactIcon = (impact: NewsItem['impact']) => {
    if (impact === 'bullish') {
      return (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
        </svg>
      );
    } else if (impact === 'bearish') {
      return (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
        </svg>
      );
    } else {
      return (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      );
    }
  };

  const getImpactText = (impact: NewsItem['impact']) => {
    switch (impact) {
      case 'bullish':
        return 'Bullish for Equities';
      case 'bearish':
        return 'Bearish Signal';
      case 'neutral':
        return 'Neutral Impact';
      default:
        return 'Market Impact';
    }
  };

  return (
    <div className="mt-8 w-full max-w-3xl animate-fade-in-up">
      <div className="mb-4 flex items-center justify-between px-1">
        <h3 className="text-base font-semibold text-text-primary">오늘의 증시 헤드라인</h3>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse bg-warning' : 'bg-success'}`}
            ></span>
            {loading ? 'Loading...' : 'Live updates'}
          </span>
          <button
            onClick={refresh}
            className="rounded bg-accent-primary/10 px-2 py-1 text-xs text-accent-primary hover:bg-accent-primary/20"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-3 rounded border border-error/30 bg-error/10 p-3 text-xs text-error">
          {error}
        </div>
      )}

      {!loading && news.length === 0 && !error && (
        <div className="rounded border border-border-color bg-bg-secondary p-4 text-sm text-text-muted">
          뉴스가 아직 없어요. 잠시 후 다시 시도해 주세요.
        </div>
      )}

      <div className="flex flex-col gap-3 opacity-100 transition-opacity">
        {news.map((item) => (
          <div
            key={item.id}
            className="cursor-pointer rounded-lg border border-border-color bg-bg-secondary px-4 py-3.5 text-left transition-all duration-300 hover:translate-x-1 hover:border-accent-primary hover:bg-bg-tertiary"
            onClick={() => askAboutNews(item.headline)}
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-accent-primary">{item.source}</span>
              <span className="text-xs text-text-muted">{item.time}</span>
            </div>

            <div className="mb-1.5 text-sm font-medium leading-relaxed text-text-primary">
              {item.headline}
            </div>

            {item.description ? (
              <div className="mb-2 line-clamp-2 text-xs leading-relaxed text-text-muted">
                {item.description}
              </div>
            ) : null}

            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs ${
                  item.impact === 'bullish'
                    ? 'bg-success/10 text-success'
                    : item.impact === 'bearish'
                      ? 'bg-error/10 text-error'
                      : 'bg-bg-chat text-text-muted'
                }`}
              >
                {getImpactIcon(item.impact)}
                {getImpactText(item.impact)}
              </span>

              {item.url ? (
                <a
                  href={item.url.startsWith('http') ? item.url : `https://${item.url}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-xs text-text-muted underline-offset-2 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  뉴스 보러 가기
                </a>
              ) : (
                <span className="text-xs text-text-muted">No link</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
