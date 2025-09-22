import { useState, useEffect } from 'react';
import type { MarketData } from '../../types/main.types';

export function MarketWidget() {
  const [marketData, setMarketData] = useState<MarketData[]>([
    { symbol: 'S&P 500', price: '4,783.45', change: '+0.82%', isPositive: true },
    { symbol: 'NASDAQ', price: '15,123.68', change: '+1.24%', isPositive: true },
    { symbol: 'DOW', price: '37,863.80', change: '-0.15%', isPositive: false }
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData(prevData =>
        prevData.map(item => {
          const currentPrice = parseFloat(item.price.replace(',', ''));
          const change = (Math.random() - 0.5) * 10;
          const newPrice = currentPrice + change;
          const changePercent = (change / currentPrice * 100).toFixed(2);
          const isPositive = change >= 0;

          return {
            ...item,
            price: newPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
            change: `${isPositive ? '+' : ''}${changePercent}%`,
            isPositive
          };
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-bg-secondary border border-border-color rounded-xl p-5 animate-fade-in-up w-full max-w-2xl mb-8">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-semibold text-text-secondary">MARKET OVERVIEW</span>
        <span className="text-xs text-text-muted">Live Data</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {marketData.map((item, index) => (
          <div
            key={index}
            className="bg-bg-chat p-3 rounded-lg border border-border-color transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/15"
          >
            <div className="text-xs font-semibold text-text-muted mb-1">{item.symbol}</div>
            <div className="text-lg font-bold mb-1">{item.price}</div>
            <div className={`text-xs font-medium ${
              item.isPositive ? 'text-success' : 'text-error'
            }`}>
              {item.change}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}