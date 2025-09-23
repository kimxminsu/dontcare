import { useState, useEffect } from 'react';
import type { MarketData } from '@/main/types/main.types';

export function MarketWidget() {
  const [marketData, setMarketData] = useState<MarketData[]>([
    { symbol: 'S&P 500', price: '4,783.45', change: '+0.82%', isPositive: true },
    { symbol: 'NASDAQ', price: '15,123.68', change: '+1.24%', isPositive: true },
    { symbol: 'DOW', price: '37,863.80', change: '-0.15%', isPositive: false },
  ]);

  // 실시간 업데이트 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData((prevData) =>
        prevData.map((item) => {
          const currentPrice = parseFloat(item.price.replace(',', ''));
          const change = (Math.random() - 0.5) * 10;
          const newPrice = currentPrice + change;
          const changePercent = ((change / currentPrice) * 100).toFixed(2);
          const isPositive = change >= 0;

          return {
            ...item,
            price: newPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
            change: `${isPositive ? '+' : ''}${changePercent}%`,
            isPositive,
          };
        }),
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mb-8 w-full max-w-2xl animate-fade-in-up rounded-xl border border-border-color bg-bg-secondary p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-text-secondary">MARKET OVERVIEW</span>
        <span className="text-xs text-text-muted">Live Data</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {marketData.map((item, index) => (
          <div
            key={index}
            className="rounded-lg border border-border-color bg-bg-chat p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/15"
          >
            <div className="mb-1 text-xs font-semibold text-text-muted">{item.symbol}</div>
            <div className="mb-1 text-lg font-bold">{item.price}</div>
            <div
              className={`text-xs font-medium ${item.isPositive ? 'text-success' : 'text-error'}`}
            >
              {item.change}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
