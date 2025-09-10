import { API_ENDPOINTS } from '@/onboarding/constants/API_ENDPOINTS';
import type { ApiError, SubscribeRequest, SubscribeResponse } from '@/onboarding/types/onboardingTypes';

async function parseMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body?.message ?? `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

export async function subscribeEmail(payload: SubscribeRequest, signal?: AbortSignal): Promise<SubscribeResponse> {
  try {
    const res = await fetch(API_ENDPOINTS.ONBOARDING.SUBSCRIBE, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });

    if (!res.ok) {
      const message = await parseMessage(res);
      throw { status: res.status, message } as ApiError;
    }

    // 서버 응답 스키마가 다르면 여기서 매핑
    return { ok: true, message: 'Subscribed' };
  } catch (err) {
    // 재던지기 – 컴포넌트에서 처리
    throw err as ApiError;
  }
}
