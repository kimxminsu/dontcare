// src/main/hook/useAdkChat.ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APP_NAME,
  createManagedSession,
  makeUserId,
  runSSEStream,
  type RunEvent,
} from '@/workbench/lib/adkClient';

interface AdkChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
}

const uid = () => crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function useAdkChat() {
  const [messages, setMessages] = useState<AdkChatMessage[]>([
    { id: uid(), role: 'system', content: 'Connecting to server...', createdAt: Date.now() },
  ]);
  const [isReady, setIsReady] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const userIdRef = useRef<string>(makeUserId());
  const sessionIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const currentAuthorRef = useRef<string | undefined>(undefined);

  // 세션 생성 (단순 버전)
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const s = await createManagedSession(APP_NAME, userIdRef.current);
        if (!mounted) return;

        sessionIdRef.current = s.id;
        setMessages((prev) => [
          ...prev,
          { id: uid(), role: 'system', content: `Session ready (${s.id})`, createdAt: Date.now() },
          {
            id: uid(),
            role: 'system',
            content: `Ask: "안녕하세요 주식 투자 비서 돈케어 입니다. 오늘의 투자 정보에 대해서 궁금하신거 있으면 물어봐주세요^^"`,
            createdAt: Date.now(),
          },
        ]);
        setIsReady(true);
      } catch (err: unknown) {
        if (!mounted) return;

        setMessages((prev) => [
          ...prev,
          {
            id: uid(),
            role: 'system',
            content: `Failed to init session: ${err instanceof Error ? err.message : String(err)}`,
            createdAt: Date.now(),
          },
        ]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const append = useCallback((m: Omit<AdkChatMessage, 'createdAt'> & { createdAt?: number }) => {
    const withTimestamp: AdkChatMessage = {
      createdAt: m.createdAt ?? Date.now(),
      ...m,
    } as AdkChatMessage;
    setMessages((prev) => [...prev, withTimestamp]);
  }, []);

  // 마지막 assistant 메시지에 델타 누적
  const appendToLastAssistant = useCallback((delta: string) => {
    setMessages((prev) => {
      const i = [...prev].reverse().findIndex((m) => m.role === 'assistant');
      if (i === -1) return prev;
      const idx = prev.length - 1 - i;
      const target = prev[idx];
      if (!target) return prev;

      const merged: AdkChatMessage = {
        id: target.id,
        role: target.role,
        content: target.content + delta,
        createdAt: target.createdAt,
      };
      return [...prev.slice(0, idx), merged, ...prev.slice(idx + 1)];
    });
  }, []);

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || !isReady || isSending) return;
      const sessionId = sessionIdRef.current;
      if (!sessionId) return;

      // 1) 사용자 메시지
      append({ id: uid(), role: 'user', content: text });

      // 2) 어시스턴트 버퍼(빈 말풍선)
      append({ id: uid(), role: 'assistant', content: '' });

      // 3) 스트리밍 시작
      setIsSending(true);
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      try {
        await runSSEStream({
          appName: APP_NAME,
          userId: userIdRef.current,
          sessionId,
          userText: text,
          signal: abortRef.current.signal,
          onEvent: (e: RunEvent) => {
            if (e.type === 'label') {
              currentAuthorRef.current = e.author;
              return;
            }
            if (e.type === 'tool_call') {
              append({
                id: uid(),
                role: 'system',
                content: `Tool Call: ${e.name}\n${JSON.stringify(e.args ?? {}, null, 2)}`,
              });
              return;
            }
            if (e.type === 'tool_result') {
              append({
                id: uid(),
                role: 'system',
                content: `Tool Result: ${e.name}\n${JSON.stringify(e.response ?? {}, null, 2)}`,
              });
              return;
            }
            if (e.type === 'delta') {
              appendToLastAssistant(e.text);
              return;
            }
          },
        });
      } catch (err: unknown) {
        appendToLastAssistant(`\n\n[Error] ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsSending(false);
      }
    },
    [append, appendToLastAssistant, isReady, isSending],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setIsSending(false);
  }, []);

  return useMemo(
    () => ({
      messages,
      isReady,
      isSending,
      send,
      stop,
    }),
    [messages, isReady, isSending, send, stop],
  );
}
