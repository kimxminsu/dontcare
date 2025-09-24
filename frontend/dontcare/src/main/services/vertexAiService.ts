import type { Session } from '@/main/types/main.types';

interface UserInfo {
  email: string;
}

interface Event {
  author?: string;
  content?: {
    role?: string;
    parts?: Array<{
      text?: string;
      functionCall?: {
        name: string;
        args: Record<string, unknown>;
      };
      functionResponse?: {
        name: string;
        response: Record<string, unknown>;
      };
    }>;
  };
}

class VertexAIService {
  private readonly API_BASE = import.meta.env.VITE_AI_API_BASE_URL;

  private getUserId(): string {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
      throw new Error('User not logged in');
    }

    try {
      const parsed: UserInfo = JSON.parse(userInfo);
      if (!parsed.email) {
        throw new Error('User email not found');
      }
      return parsed.email;
    } catch {
      throw new Error('Invalid user info in localStorage');
    }
  }

  async createSession(displayName?: string): Promise<Session> {
    const userId = this.getUserId();

    const url = `${this.API_BASE}/sessions`;
    const body: { user_id: string; state: Record<string, unknown>; displayName?: string } = {
      user_id: userId,
      state: {},
    };

    // displayName이 제공되면 포함
    if (displayName) {
      body.displayName = displayName;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Session creation failed: ${response.status}`);
    }

    const data = await response.json();
    const sessionData = data.output || data; // 백엔드 응답 구조 호환성

    return {
      id: sessionData.id,
      displayName: sessionData.displayName || `Session ${sessionData.id?.slice(0, 8)}...`,
      state: sessionData.state || sessionData.sessionState || {},
      createdAt: sessionData.createdAt ? new Date(sessionData.createdAt) : new Date(),
      updatedAt: sessionData.updatedAt ? new Date(sessionData.updatedAt) : new Date(),
    };
  }

  async listSessions(): Promise<Session[]> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/sessions?user_id=${encodeURIComponent(userId)}`;

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`List sessions failed: ${response.status}`);
    }

    const data = await response.json();
    const sessions = data.output?.sessions || data.sessions || [];

    return sessions.map((session: Record<string, unknown>) => ({
      id: session.id as string,
      displayName:
        (session.displayName as string) || `Session ${(session.id as string)?.slice(0, 8)}...`,
      state: ((session.state || session.sessionState) as Record<string, unknown>) || {},
      createdAt: session.createdAt ? new Date(session.createdAt as string) : new Date(),
      updatedAt: session.updatedAt ? new Date(session.updatedAt as string) : new Date(),
    }));
  }

  async getSession(sessionId: string): Promise<Session> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/sessions/${sessionId}?user_id=${encodeURIComponent(userId)}`;

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`Get session failed: ${response.status}`);
    }

    const data = await response.json();
    const sessionData = data.output || data;

    return {
      id: sessionData.id,
      displayName: sessionData.displayName || `Session ${sessionData.id?.slice(0, 8)}...`,
      state: sessionData.state || sessionData.sessionState || {},
      createdAt: sessionData.createdAt ? new Date(sessionData.createdAt) : new Date(),
      updatedAt: sessionData.updatedAt ? new Date(sessionData.updatedAt) : new Date(),
      events: sessionData.events || [],
    };
  }

  async streamMessage(
    sessionId: string,
    message: string,
    onToken: (content: string) => void,
    onToolCall: (name: string, args: Record<string, unknown>) => void,
    onToolResult: (name: string, response: Record<string, unknown>) => void,
    onComplete: () => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    const userId = this.getUserId();

    const payload = {
      message: message,
      user_id: userId,
      session_id: sessionId,
    };

    try {
      const response = await fetch(`${this.API_BASE}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Streaming failed: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process SSE events (separated by \n\n)
        let idx;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const rawEvent = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);

          const dataLines = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());

          if (!dataLines.length) continue;

          const dataStr = dataLines.join('\n');
          try {
            const eventObj = JSON.parse(dataStr);

            const parts = eventObj?.content?.parts;
            if (Array.isArray(parts)) {
              for (const part of parts) {
                // Handle tool calls
                const fc = part.functionCall || part.function_call;
                if (fc && typeof fc.name === 'string') {
                  let argsObj = fc.args;
                  if (typeof argsObj === 'string') {
                    try {
                      argsObj = JSON.parse(argsObj);
                    } catch (e) {
                      console.warn('Failed to parse function call args:', e);
                    }
                  }
                  onToolCall(fc.name, argsObj || {});
                }

                // Handle tool results
                const fr = part.functionResponse || part.function_response;
                if (fr && typeof fr.name === 'string') {
                  let respObj = fr.response;
                  if (typeof respObj === 'string') {
                    try {
                      respObj = JSON.parse(respObj);
                    } catch (e) {
                      console.warn('Failed to parse function response:', e);
                    }
                  }
                  onToolResult(fr.name, respObj || {});
                }

                // Handle text content
                if (typeof part.text === 'string') {
                  onToken(part.text);
                }
              }
            }
          } catch (e) {
            console.warn('Failed to parse SSE event:', dataStr, e);
          }
        }
      }

      onComplete();
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Streaming failed'));
    }
  }
  // updateSession 메소드 제거됨 - 세션 생성 시 displayName 직접 설정 가능

  async deleteSession(sessionId: string): Promise<void> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/sessions/${sessionId}?user_id=${encodeURIComponent(userId)}`;

    const response = await fetch(url, { method: 'DELETE' });

    if (!response.ok) {
      throw new Error(`Delete session failed: ${response.status}`);
    }
  }
}

export const vertexAIService = new VertexAIService();
export type { Session, Event };
