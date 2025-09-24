import { useCallback, useEffect, useState } from 'react';
import type { ApiStockItem, MarketData } from '@/main/types/main.types';
import { fetchStocks } from '@/main/services/stocks';
import { formatNumber } from '@/main/utils/number';

const normalize = (item: ApiStockItem): MarketData => {
  const rate = Number(item.changeRate);
  const isPositive = !Number.isNaN(rate) ? rate >= 0 : String(item.changeRate)[0] !== '-';
  return {
    symbol: item.market || item.title,
    price: formatNumber(item.price),
    change: `${isPositive ? '+' : ''}${(Number.isNaN(rate) ? 0 : rate).toFixed(2)}%`,
    isPositive,
  };
};

export function useMarketData(refreshMs = 30000) {
  const [data, setData] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string>('');

  const load = useCallback(async () => {
    try {
      setError(null);
      const rows = await fetchStocks();
      setData(rows.map(normalize));
      setUpdatedAt(new Date().toLocaleTimeString());
    } catch (e: any) {
      setError(e?.message ?? 'failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);

  return { data, loading, error, updatedAt, reload: load };
}
