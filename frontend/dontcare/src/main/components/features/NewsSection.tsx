import { useState, useEffect } from 'react';
import type { NewsItem } from '@/main/types/main.types';

export function NewsSection() {
  const [news, setNews] = useState<NewsItem[]>([
    {
      id: '1',
      headline: 'Fed Signals Potential Rate Pause in Q2 2025 After Strong Economic Data',
      source: 'Reuters',
      time: '2 minutes ago',
      impact: 'bullish',
    },
    {
      id: '2',
      headline: 'Apple Announces Breakthrough in AI Chip Development, Stock Surges 3.5%',
      source: 'Bloomberg',
      time: '15 minutes ago',
      impact: 'bullish',
    },
    {
      id: '3',
      headline: 'European Markets Close Mixed Amid Rising Geopolitical Tensions',
      source: 'Financial Times',
      time: '1 hour ago',
      impact: 'neutral',
    },
    {
      id: '4',
      headline: 'Tesla Q4 Deliveries Beat Expectations, EV Market Shows Strong Recovery',
      source: 'CNBC',
      time: '2 hours ago',
      impact: 'bullish',
    },
    {
      id: '5',
      headline: 'Oil Prices Drop 2% on Unexpected US Inventory Build',
      source: 'WSJ',
      time: '3 hours ago',
      impact: 'bearish',
    },
  ]);

  const askAboutNews = (headline: string) => {
    const input = document.getElementById('messageInput') as HTMLTextAreaElement;
    if (input) {
      input.value = `Tell me more about: ${headline}`;
      input.focus();

      // Auto-resize textarea
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 200) + 'px';
    }
  };

  // 뉴스 업데이트 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      setNews((prevNews) =>
        prevNews.map((item) => {
          const currentText = item.time;
          if (currentText.includes('minute')) {
            const minutes = parseInt(currentText) + 1;
            return {
              ...item,
              time: minutes === 60 ? '1 hour ago' : `${minutes} minutes ago`,
            };
          } else if (currentText.includes('hour')) {
            const hours = parseInt(currentText) + 1;
            return {
              ...item,
              time: hours === 1 ? '1 hour ago' : `${hours} hours ago`,
            };
          }
          return item;
        }),
      );
    }, 60000); // Update every minute

    return () => clearInterval(interval);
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
        return 'Energy Sector Pressure';
      case 'neutral':
        return 'Neutral Impact';
      default:
        return 'Market Impact';
    }
  };

  return (
    <div className="mt-8 w-full max-w-3xl animate-fade-in-up">
      <div className="mb-4 flex items-center justify-between px-1">
        <h3 className="text-base font-semibold text-text-primary">Latest Market Headlines</h3>
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-success"></span>
          Live updates
        </span>
      </div>
      <div className="flex flex-col gap-3">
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
          </div>
        ))}
      </div>
    </div>
  );
}
