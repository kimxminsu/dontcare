import { AI_API_BASE } from '@/main/lib/aiApiClient';
import type { ApiStockItem } from '@/main/types/main.types';

export async function fetchStocks(): Promise<ApiStockItem[]> {
  const res = await fetch(`${AI_API_BASE}/stocks/`, { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
