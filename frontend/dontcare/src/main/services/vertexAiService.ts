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

    console.log('[DEBUG] streamMessage 시작:', {
      sessionId,
      message: message.substring(0, 50) + '...',
      userId,
      API_BASE: this.API_BASE,
    });

    try {
      console.log('[DEBUG] fetch 요청 전송 시작...');
      const response = await fetch(`${this.API_BASE}/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      console.log('[DEBUG] fetch 응답 받음:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        hasBody: !!response.body,
        headers: Object.fromEntries(response.headers.entries()),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Streaming failed: ${response.status}`);
      }

      console.log('[DEBUG] 스트림 읽기 시작...');
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let chunkCount = 0;

      while (true) {
        console.log('[DEBUG] reader.read() 호출 중...');
        const { value, done } = await reader.read();
        chunkCount++;

        console.log('[DEBUG] 청크 받음:', {
          chunkNumber: chunkCount,
          done,
          valueLength: value ? value.length : 0,
          bufferLength: buffer.length,
        });

        if (done) {
          console.log('[DEBUG] 스트림 읽기 완료');
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        console.log('[DEBUG] 버퍼 업데이트됨, 길이:', buffer.length);

        // Process SSE events (separated by \n\n)
        let idx;
        let eventCount = 0;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          eventCount++;
          const rawEvent = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);

          console.log('[DEBUG] SSE 이벤트 처리 중:', {
            eventNumber: eventCount,
            rawEventLength: rawEvent.length,
            rawEventPreview: rawEvent.substring(0, 100),
          });

          const dataLines = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());

          if (!dataLines.length) {
            console.log('[DEBUG] 데이터 라인이 없음, 건너뜀');
            continue;
          }

          const dataStr = dataLines.join('\n');
          console.log('[DEBUG] 데이터 문자열 파싱 시도:', dataStr.substring(0, 200));

          try {
            const eventObj = JSON.parse(dataStr);
            console.log('[DEBUG] JSON 파싱 성공:', {
              hasContent: !!eventObj.content,
              hasParts: !!eventObj.content?.parts,
              partsLength: eventObj.content?.parts?.length || 0,
            });

            const parts = eventObj?.content?.parts;
            if (Array.isArray(parts)) {
              console.log('[DEBUG] parts 처리 시작, 개수:', parts.length);
              for (const [index, part] of parts.entries()) {
                console.log(`[DEBUG] part ${index + 1} 처리:`, {
                  hasText: typeof part.text === 'string',
                  textLength: part.text ? part.text.length : 0,
                  hasFunctionCall: !!(part.functionCall || part.function_call),
                  hasFunctionResponse: !!(part.functionResponse || part.function_response),
                });

                // Handle tool calls
                const fc = part.functionCall || part.function_call;
                if (fc && typeof fc.name === 'string') {
                  console.log('[DEBUG] 툴 호출 처리:', fc.name);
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
                  console.log('[DEBUG] 툴 결과 처리:', fr.name);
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
                  console.log('[DEBUG] 텍스트 토큰 전달:', part.text.length, '문자');
                  onToken(part.text);
                }
              }
            } else {
              console.log('[DEBUG] parts가 배열이 아니거나 없음');
            }
          } catch (e) {
            console.warn('[DEBUG] SSE 이벤트 파싱 실패:', dataStr.substring(0, 100), e);
          }
        }
      }

      console.log('[DEBUG] 스트림 처리 완료, onComplete() 호출');
      onComplete();
    } catch (error) {
      console.error('[DEBUG] streamMessage 에러 발생:', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
      });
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
