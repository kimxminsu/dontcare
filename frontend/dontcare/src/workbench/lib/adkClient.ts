// src/main/lib/adkClient.ts

export const API_BASE =
  (import.meta as { env?: { VITE_API_BASE?: string } })?.env?.VITE_API_BASE ??
  'https://j13e107.p.ssafy.io/ai';

export const SESSIONS_BASE =
  (import.meta as { env?: { VITE_SESSIONS_BASE?: string } })?.env?.VITE_SESSIONS_BASE ??
  'https://j13e107.p.ssafy.io:9000';

export const APP_NAME =
  (import.meta as { env?: { VITE_APP_NAME?: string } })?.env?.VITE_APP_NAME ?? 'agents';

export function makeUserId() {
  return 'u_' + Math.random().toString(36).slice(2, 8);
}

// ✅ 세션 생성: POST /sessions
export async function createManagedSession(appName: string, userId: string) {
  const url = `${SESSIONS_BASE}/sessions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // 백엔드가 user/app 정보를 받도록 포함(무시돼도 무해)
    body: JSON.stringify({ user_id: userId, app_name: appName }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Session create failed: ${res.status} ${txt}`);
  }
  const data = await res.json().catch(() => ({}));
  const id =
    data?.session_id ??
    data?.id ??
    data?.sessionId;

  if (!id) throw new Error('Session create failed: missing session id in response');
  return { id: String(id) };
}
export type RunEvent =
  | { type: 'label'; author?: string }
  | { type: 'delta'; author?: string; text: string }
  | { type: 'tool_call'; author?: string; name: string; args: unknown }
  | { type: 'tool_result'; author?: string; name: string; response: unknown }
  | { type: 'done' };

export async function runSSEStream(params: {
  appName: string;
  userId: string;
  sessionId: string;
  userText: string;
  signal?: AbortSignal;
  onEvent?: (e: RunEvent) => void;
}) {
  const payload = {
    app_name: params.appName,
    user_id: params.userId,
    session_id: params.sessionId,
    new_message: { role: 'user', parts: [{ text: params.userText }] },
    streaming: true,
  };

  const res = await fetch(`${API_BASE}/run_sse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: params.signal || null,
  });
  const body = res.body;
  if (!res.ok || !body) {
    const txt = await res.text().catch(() => '');
    throw new Error(`run_sse failed: ${res.status} ${txt}`);
  }

  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let idx: number;
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const raw = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);

      const dataLines = raw
        .split('\n')
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trim());

      if (!dataLines.length) continue;

      const jsonStr = dataLines.join('\n');
      try {
        const ev = JSON.parse(jsonStr);
        const author = ev?.author as string | undefined;
        const parts = ev?.content?.parts as unknown[] | undefined;

        if (author) params.onEvent?.({ type: 'label', author });

        if (Array.isArray(parts)) {
          for (const p of parts) {
            if (typeof p === 'object' && p !== null) {
              const part = p as Record<string, unknown>;
              const fc = part.functionCall || part.function_call;
              if (fc && typeof fc === 'object' && fc !== null && 'name' in fc) {
                const funcCall = fc as { name: string; args?: unknown };
                let args = funcCall.args;
                if (typeof args === 'string') {
                  try {
                    args = JSON.parse(args);
                  } catch {}
                }
                const event: RunEvent = {
                  type: 'tool_call',
                  ...(author && { author }),
                  name: String(funcCall.name),
                  args,
                };
                params.onEvent?.(event);
              }
              const fr = part.functionResponse || part.function_response;
              if (fr && typeof fr === 'object' && fr !== null && 'name' in fr) {
                const funcResp = fr as { name: string; response?: unknown };
                let resp = funcResp.response;
                if (typeof resp === 'string') {
                  try {
                    resp = JSON.parse(resp);
                  } catch {}
                }
                const event: RunEvent = {
                  type: 'tool_result',
                  ...(author && { author }),
                  name: String(funcResp.name),
                  response: resp,
                };
                params.onEvent?.(event);
              }
              if ('text' in part && typeof part.text === 'string' && part.text.length) {
                const event: RunEvent = {
                  type: 'delta',
                  ...(author && { author }),
                  text: String(part.text),
                };
                params.onEvent?.(event);
              }
            }
          }
        }
      } catch {
        // 비텍스트 이벤트는 무시
      }
    }
  }

  params.onEvent?.({ type: 'done' });
}
