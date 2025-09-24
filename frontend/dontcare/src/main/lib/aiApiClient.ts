// /ai prefix 전용
export const AI_API_BASE =
  import.meta.env?.VITE_AI_API_BASE_URL ??
  (() => {
    throw new Error('VITE_AI_API_BASE_URL environment variable is required');
  })();

// 안전한 URL 결합 유틸 (중복 슬래시 방지)
export const join = (base: string, path: string) =>
  `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = join(AI_API_BASE, path);
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    mode: 'cors',
    credentials: 'omit',
    ...init,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  return res.json();
}
