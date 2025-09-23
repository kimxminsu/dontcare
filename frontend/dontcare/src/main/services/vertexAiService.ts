interface UserInfo {
  email: string;
}

interface Session {
  id: string;
  displayName: string;
  state: Record<string, unknown>;
  events?: Event[];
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

interface StreamMessage {
  app_name: string;
  user_id: string;
  session_id: string;
  new_message: {
    role: string;
    parts: Array<{ text: string }>;
  };
  streaming: boolean;
}

class VertexAIService {
  private readonly API_BASE = 'http://localhost:8000';
  private readonly APP_NAME = 'agents';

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

  private generateDisplayName(prompt: string): string {
    // Extract first few words/characters from prompt for display name
    const words = prompt.trim().split(/\s+/).slice(0, 3);
    let displayName = words.join(' ');

    // Limit to 30 characters max
    if (displayName.length > 30) {
      displayName = displayName.substring(0, 27) + '...';
    }

    return displayName || `세션 ${new Date().toLocaleString()}`;
  }

  async createSession(initialPrompt: string): Promise<Session> {
    const userId = this.getUserId();
    const displayName = this.generateDisplayName(initialPrompt);

    const url = `${this.API_BASE}/apps/${this.APP_NAME}/users/${userId}/sessions`;
    const body = {
      state: {},
      displayName,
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
    return {
      id: data.id,
      displayName: data.displayName || displayName,
      state: data.state || {},
    };
  }

  async listSessions(): Promise<Session[]> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/apps/${this.APP_NAME}/users/${userId}/sessions`;

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`List sessions failed: ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.items || [];
  }

  async getSession(sessionId: string): Promise<Session> {
    const userId = this.getUserId();
    const url = `${this.API_BASE}/apps/${this.APP_NAME}/users/${userId}/sessions/${sessionId}`;

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`Get session failed: ${response.status}`);
    }

    return await response.json();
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

    const payload: StreamMessage = {
      app_name: this.APP_NAME,
      user_id: userId,
      session_id: sessionId,
      new_message: {
        role: 'user',
        parts: [{ text: message }],
      },
      streaming: true,
    };

    try {
      const response = await fetch(`${this.API_BASE}/run_sse`, {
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
}

export const vertexAIService = new VertexAIService();
export type { Session, Event };
