// src/main/lib/newsAdapter.ts
import type { NewsItem } from '@/main/types/main.types';
import { formatTimeAgo, getMarketSentiment } from '@/main/lib/newsUtils';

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

export function adaptNewsResponse(payload: NewsApiResponse): NewsItem[] {
  const items = payload?.items ?? [];
  return items.map((n, idx) => {
    const title = n.title ?? 'No title';
    const desc = n.description ?? null;
    const when = n.pub_date ?? n.publication_date;
    const url = n.original_link ?? n.link ?? n.url ?? '#';
    const image = n.image_url ?? n.image ?? n.thumbnail ?? null;
    const impact = getMarketSentiment(title, desc ?? undefined);

    return {
      id: String(n.id ?? `news-${idx}`),
      headline: title,
      source: n.publisher ?? 'Unknown',
      time: formatTimeAgo(when),
      impact,
      url,
      imageUrl: image,
      description: desc,
    };
  });
}
