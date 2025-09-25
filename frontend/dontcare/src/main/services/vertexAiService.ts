import { SessionLogger } from '@/main/utils/sessionLogger';
import {
  validateSession,
  checkSessionIntegrity,
  sanitizeSession,
} from '@/main/utils/sessionValidation';

interface UserInfo {
  email: string;
}

// Google Cloud 리소스 이름에서 세션 ID를 추출하는 헬퍼 함수
export function extractSessionId(sessionName: string | undefined): string {
  if (!sessionName || typeof sessionName !== 'string') {
    return '';
  }

  return sessionName.split('/').pop() || '';
}

interface Session {
  name: string; // Google Cloud 리소스 이름: projects/.../sessions/{sessionId}
  displayName: string;
  state: Record<string, unknown>;
  events?: Event[];
  userId?: string;
  appName?: string;
  lastUpdateTime?: number;
  createdAt?: Date;
  updatedAt?: Date;
  isActive?: boolean;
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
  private readonly API_BASE_STREAM = import.meta.env.VITE_STREAM_API_URL;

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

  async createSession(): Promise<Session> {
    const userId = this.getUserId();

    const url = `${this.API_BASE}/sessions`;
    const body = {
      user_id: userId,
      state: {},
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Session creation failed: ${response.status}`);
    }

    const data = await response.json();

    // 백엔드가 id를 반환하는 경우 Google Cloud 리소스 이름 구성
    const sessionId = data.output.id;
    const sessionName = sessionId
      ? `projects/234660980134/locations/us-central1/reasoningEngines/5973061733521031168/sessions/${sessionId}`
      : data.output.name;

    return {
      name: sessionName,
      displayName:
        data.output.displayName || `Session ${sessionId ? sessionId.slice(0, 8) : 'unknown'}`,
      state: data.output.sessionState || {},
      events: data.output.events || [],
      userId: data.output.userId,
      appName: data.output.appName,
      lastUpdateTime: data.output.lastUpdateTime,
      createdAt: data.output.createTime ? new Date(data.output.createTime) : new Date(),
      updatedAt: data.output.updateTime ? new Date(data.output.updateTime) : new Date(),
      isActive: data.output.isActive || true,
    };
  }

  async listSessions(
    pageToken?: string,
    pageSize: number = 20,
  ): Promise<{
    sessions: Session[];
    nextPageToken: string | null;
  }> {
    const userId = this.getUserId();
    const params = new URLSearchParams({
      user_id: userId,
      page_size: pageSize.toString(),
    });

    if (pageToken) {
      params.append('page_token', pageToken);
    }

    const url = `${this.API_BASE}/sessions?${params.toString()}`;

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`List sessions failed: ${response.status}`);
    }

    const data = await response.json();
    const sessionsData = data.output?.sessions || [];
    const nextPageToken = data.output?.nextPageToken || null;

    const sessions = sessionsData.map((session: Record<string, unknown>) => ({
      name: session.name as string,
      displayName:
        (session.displayName as string) ||
        `Session ${session.name ? (session.name as string).split('/').pop()?.slice(0, 8) : 'unknown'}`,
      state: (session.sessionState as Record<string, unknown>) || {},
      events: (session.events as Event[]) || [],
      userId: session.userId as string,
      appName: session.appName as string,
      lastUpdateTime: session.lastUpdateTime as number,
      createdAt: session.createTime ? new Date(session.createTime as string) : new Date(),
      updatedAt: session.updateTime ? new Date(session.updateTime as string) : new Date(),
      isActive: (session.isActive as boolean) || true,
    }));

    return { sessions, nextPageToken };
  }

  async getSession(sessionId: string): Promise<Session> {
    const userId = this.getUserId();
    const operationId = SessionLogger.startOperation(sessionId, 'load');

    SessionLogger.debug('VertexAIService', `Starting getSession for ID: ${sessionId}`, { userId });

    const url = `${this.API_BASE}/sessions/${sessionId}?user_id=${encodeURIComponent(userId)}`;

    try {
      const response = await fetch(url, { method: 'GET' });

      if (!response.ok) {
        const errorMessage = `Get session failed: ${response.status}`;
        SessionLogger.logSessionError(
          sessionId,
          new Error(errorMessage),
          'getSession-fetch',
          userId,
        );
        SessionLogger.endOperation(operationId, false, errorMessage);
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const sessionData = data.output;

      SessionLogger.debug('VertexAIService', 'Raw session data received', {
        sessionId,
        hasName: !!sessionData.name,
        hasDisplayName: !!sessionData.displayName,
        eventsCount: sessionData.events?.length || 0,
      });

      // ✅ Session name recovery logic with enhanced logging
      let sessionName = sessionData.name;
      if (!sessionName || typeof sessionName !== 'string' || sessionName.trim() === '') {
        SessionLogger.warn('VertexAIService', 'Missing or invalid session name, reconstructing', {
          sessionId,
          originalName: sessionName,
          userId,
        });

        sessionName = `projects/234660980134/locations/us-central1/reasoningEngines/5973061733521031168/sessions/${sessionId}`;
        SessionLogger.info('VertexAIService', 'Session name reconstructed', {
          sessionId,
          reconstructedName: sessionName,
        });
      }

      // ✅ Display name generation logic improvement with logging
      let displayName = sessionData.displayName;
      if (!displayName || typeof displayName !== 'string' || displayName.trim() === '') {
        // Try to extract session ID from the name for a better display name
        const extractedId = sessionName.split('/').pop();
        displayName =
          extractedId && extractedId !== 'unknown'
            ? `Session ${extractedId.slice(0, 8)}`
            : `Session ${sessionId.slice(0, 8)}`;

        SessionLogger.info('VertexAIService', 'Display name generated', {
          sessionId,
          generatedDisplayName: displayName,
          extractedId,
        });
      }

      // ✅ Validate critical session data with logging
      if (!sessionId || sessionId.trim() === '') {
        const error = new Error('Session ID is required but was empty or undefined');
        SessionLogger.logSessionError(sessionId || 'empty', error, 'getSession-validation', userId);
        SessionLogger.endOperation(operationId, false, error.message);
        throw error;
      }

      // ✅ Create session object
      const session: Session = {
        name: sessionName,
        displayName: displayName,
        state: sessionData.sessionState || {},
        events: sessionData.events || [],
        userId: sessionData.userId,
        appName: sessionData.appName,
        lastUpdateTime: sessionData.lastUpdateTime,
        createdAt: sessionData.createTime ? new Date(sessionData.createTime) : new Date(),
        updatedAt: sessionData.updateTime ? new Date(sessionData.updateTime) : new Date(),
        isActive: sessionData.isActive || true,
      };

      // ✅ Enhanced validation with SessionLogger
      const validation = validateSession(session, 'getSession-final-validation');
      if (!validation.isValid) {
        SessionLogger.logSessionError(
          sessionId,
          new Error('Session validation failed'),
          'getSession-validation',
          userId,
        );
        SessionLogger.endOperation(
          operationId,
          false,
          `Validation failed: ${validation.errors.join(', ')}`,
        );

        // Try to sanitize the session before failing
        const sanitizedSession = sanitizeSession(session, sessionId);
        if (sanitizedSession && checkSessionIntegrity(sanitizedSession)) {
          SessionLogger.info('VertexAIService', 'Session recovered through sanitization', {
            sessionId,
          });
          SessionLogger.endOperation(operationId, true);
          SessionLogger.logSessionSnapshot(
            sessionId,
            sanitizedSession as unknown as Record<string, unknown>,
          );
          return sanitizedSession;
        }

        throw new Error(`Session validation failed: ${validation.errors.join(', ')}`);
      }

      // ✅ Final integrity check
      const finalSessionId = this.extractSessionId(session.name);
      if (!finalSessionId || finalSessionId !== sessionId) {
        const error = new Error(
          `Session data inconsistency: expected ${sessionId}, got ${finalSessionId}`,
        );
        SessionLogger.logSessionError(sessionId, error, 'getSession-id-mismatch', userId);
        SessionLogger.endOperation(operationId, false, error.message);
        throw error;
      }

      // ✅ Success logging
      SessionLogger.endOperation(operationId, true);
      SessionLogger.info('VertexAIService', 'Session successfully loaded and validated', {
        sessionId,
      });
      SessionLogger.logSessionSnapshot(sessionId, session as unknown as Record<string, unknown>);

      return session;
    } catch (error) {
      SessionLogger.logSessionError(sessionId, error, 'getSession', userId);
      SessionLogger.endOperation(
        operationId,
        false,
        error instanceof Error ? error.message : 'Unknown error',
      );
      throw error;
    }
  }

  // ✅ Add instance method for session ID extraction (for internal validation)
  private extractSessionId(sessionName: string | undefined): string {
    return extractSessionId(sessionName);
  }

  async streamMessage(
    sessionId: string,
    message: string,
    appName: string,
    onToken: (content: string) => void,
    onToolCall: (name: string, args: Record<string, unknown>) => void,
    onToolResult: (name: string, response: Record<string, unknown>) => void,
    onComplete: () => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    const userId = this.getUserId();
    const payload = {
      appName: appName,
      user_id: userId,
      session_id: sessionId,
      new_message: { role: 'user', parts: [{ text: message }] },
      streaming: true, // token-level streaming
    };

    try {
      const response = await fetch(`${this.API_BASE_STREAM}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Streaming failed: ${response.status}`);
      }

      // 디버깅: 응답 헤더 확인
      console.log('Streaming response headers:', Object.fromEntries(response.headers.entries()));
      console.log('Content-Type:', response.headers.get('content-type'));

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          console.log('Streaming completed');
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        console.log('Received chunk:', chunk);
        buffer += chunk;

        // SSE 이벤트 처리 (\n\n로 구분됨)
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
          if (!dataStr || dataStr.trim() === '') {
            continue;
          }

          try {
            const eventObj = JSON.parse(dataStr);

            const parts = eventObj?.content?.parts;
            if (Array.isArray(parts)) {
              for (const part of parts) {
                // 도구 호출 처리
                const fc = part.functionCall || part.function_call;
                if (fc && typeof fc.name === 'string') {
                  let argsObj = fc.args;
                  if (typeof argsObj === 'string') {
                    try {
                      argsObj = JSON.parse(argsObj);
                    } catch {
                      // Failed to parse function call args
                    }
                  }
                  onToolCall(fc.name, argsObj || {});
                }

                // 도구 결과 처리
                const fr = part.functionResponse || part.function_response;
                if (fr && typeof fr.name === 'string') {
                  let respObj = fr.response;
                  if (typeof respObj === 'string') {
                    try {
                      respObj = JSON.parse(respObj);
                    } catch {
                      // Failed to parse function response
                    }
                  }
                  onToolResult(fr.name, respObj || {});
                }

                // 텍스트 콘텐츠 처리
                if (typeof part.text === 'string') {
                  onToken(part.text);
                }
              }
            }
          } catch {
            // JSON 파싱 실패 시 스트림 계속 진행
            continue;
          }
        }
      }

      onComplete();
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Streaming failed'));
    }
  }
  async updateSession(sessionId: string, displayName: string): Promise<void> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/sessions/${sessionId}?user_id=${encodeURIComponent(userId)}`;
    const body = {
      displayName: displayName,
    };

    const response = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Update session failed: ${response.status}`);
    }
  }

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
