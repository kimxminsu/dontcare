// src/main/lib/adkClient.ts
export const API_BASE = (import.meta as any)?.env?.VITE_API_BASE ?? 'https://j13e107.p.ssafy.io/ai';
export const APP_NAME = (import.meta as any)?.env?.VITE_APP_NAME ?? 'agents';

export function makeUserId() {
  return 'u_' + Math.random().toString(36).slice(2, 8);
}

export async function createManagedSession(appName: string, userId: string) {
  const url = `${API_BASE}/apps/${appName}/users/${userId}/sessions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state: {} }),
  });
  if (!res.ok) throw new Error(`Session create failed: ${res.status}`);
  return (await res.json()) as { id: string };
}

export type RunEvent =
  | { type: 'label'; author?: string }
  | { type: 'delta'; author?: string; text: string }
  | { type: 'tool_call'; author?: string; name: string; args: any }
  | { type: 'tool_result'; author?: string; name: string; response: any }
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
        const parts = ev?.content?.parts as any[] | undefined;

        if (author) params.onEvent?.({ type: 'label', author });

        if (Array.isArray(parts)) {
          for (const p of parts) {
            const fc = p.functionCall || p.function_call;
            if (fc?.name) {
              let args = fc.args;
              if (typeof args === 'string') {
                try {
                  args = JSON.parse(args);
                } catch {}
              }
              const event: RunEvent = {
                type: 'tool_call',
                ...(author && { author }),
                name: String(fc.name),
                args,
              };
              params.onEvent?.(event);
            }
            const fr = p.functionResponse || p.function_response;
            if (fr?.name) {
              let resp = fr.response;
              if (typeof resp === 'string') {
                try {
                  resp = JSON.parse(resp);
                } catch {}
              }
              const event: RunEvent = {
                type: 'tool_result',
                ...(author && { author }),
                name: String(fr.name),
                response: resp,
              };
              params.onEvent?.(event);
            }
            if (typeof p.text === 'string' && p.text.length) {
              const event: RunEvent = {
                type: 'delta',
                ...(author && { author }),
                text: String(p.text),
              };
              params.onEvent?.(event);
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
