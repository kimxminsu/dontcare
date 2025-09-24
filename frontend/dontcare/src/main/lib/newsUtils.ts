// src/main/lib/newsUtils.ts
export function formatTimeAgo(dateString?: string): string {
  if (!dateString) return 'Recently';
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((+now - +date) / 1000 / 60);
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  } catch {
    return 'Recently';
  }
}

export function getMarketSentiment(
  title = '',
  description = '',
): 'bullish' | 'bearish' | 'neutral' {
  const text = `${title} ${description}`.toLowerCase();
  const bull = [
    'surge',
    'rise',
    'beat',
    'breakthrough',
    'growth',
    'increase',
    'gains',
    'up',
    'positive',
  ];
  const bear = ['drop', 'fall', 'decline', 'pressure', 'loss', 'down', 'crash', 'negative', 'weak'];
  const bCount = bull.filter((k) => text.includes(k)).length;
  const sCount = bear.filter((k) => text.includes(k)).length;
  if (bCount > sCount) return 'bullish';
  if (sCount > bCount) return 'bearish';
  return 'neutral';
}
