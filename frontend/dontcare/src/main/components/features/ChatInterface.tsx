import { vertexAIService, extractSessionId } from '@/main/services/vertexAiService';
import { useMainStore } from '@/main/stores/mainStore';
import { useComposerStore } from '@/main/stores/useComposerStore';
import type { ChatMessage, Session } from '@/main/types/main.types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function ChatInterface() {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();
  const { draft, focusTick, clear } = useComposerStore();
  const {
    agents,
    activeSession,
    setActiveAgent,
    addMessage,
    updateStreamingMessage,
    setIsTyping,
    setIsFirstMessage,
    setActiveSession,
    addSession,
    setSessions,
    isTyping,
  } = useMainStore();

  // ComposerStore와 동기화
  useEffect(() => {
    if (draft && draft !== inputValue) {
      setInputValue(draft);
      // 텍스트에어리어 자동 크기 조정
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
      }
    }
  }, [draft, inputValue]);

  // 포커스 요청 처리
  useEffect(() => {
    if (focusTick > 0 && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [focusTick]);

  const determineAgent = useCallback(
    (message: string) => {
      const lowerMessage = message.toLowerCase();

      for (const agent of agents) {
        if (agent.keywords.some((keyword) => lowerMessage.includes(keyword))) {
          return agent.id;
        }
      }

      return 'finance'; // 기본 에이전트
    },
    [agents],
  );

  const sendMessage = useCallback(async () => {
    if (!inputValue.trim()) return;

    const messageText = inputValue.trim();
    setInputValue('');
    clear(); // ComposerStore의 draft 상태도 초기화

    try {
      // 첫 번째 메시지에서 웰컴 화면 숨기기
      setIsFirstMessage(false);

      // 활성 에이전트 결정 및 설정
      const agentId = determineAgent(messageText);
      setActiveAgent(agentId);

      // 사용자 메시지 추가
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        content: messageText,
        type: 'user',
        timestamp: new Date(),
      };
      addMessage(userMessage);

      let sessionToUse = activeSession;

      // 첫 번째 메시지인 경우 세션 생성
      if (!sessionToUse) {
        try {
          // 1. 세션 생성 (displayName 없이)
          sessionToUse = await vertexAIService.createSession();

          // 2. displayName 추출 및 설정
          const firstSentence = messageText.split(/[.!?]/)[0];
          const extracted = firstSentence && firstSentence.length > 0 ? firstSentence : messageText;
          const displayName =
            extracted && extracted.length > 64 ? extracted.substring(0, 64) : extracted;

          // 3. PATCH 요청으로 displayName 설정
          await vertexAIService.updateSession(extractSessionId(sessionToUse.name), displayName);

          // 4. 세션 리스트 조회로 최신 정보 가져오기
          const updatedSessionsResponse = await vertexAIService.listSessions();
          const updatedSessions = updatedSessionsResponse.sessions;
          setSessions(updatedSessions);

          // 5. TanStack Query 캐시 무효화하여 ChatHistory 세션 목록 새로고침
          queryClient.invalidateQueries({ queryKey: ['sessions'] });

          // 6. 업데이트된 세션 정보로 activeSession 설정
          if (!sessionToUse) {
            console.error('Session creation failed: sessionToUse is null');
            setActiveAgent(null);
            return;
          }

          const sessionName = sessionToUse.name;
          const updatedSession = updatedSessions.find((s: Session) => s.name === sessionName);
          if (updatedSession) {
            sessionToUse = updatedSession;
            setActiveSession(updatedSession);
          } else {
            setActiveSession(sessionToUse);
            addSession(sessionToUse);
          }
        } catch (error) {
          console.error('Failed to create session:', error);
          setActiveAgent(null);
          return;
        }
      }

      // 스트리밍 응답 시작
      setIsTyping(true);

      // 스트리밍을 위한 AI 메시지 자리표시자 생성
      const aiMessageId = (Date.now() + 1).toString();
      const aiMessage: ChatMessage = {
        id: aiMessageId,
        content: '',
        type: 'ai',
        timestamp: new Date(),
        agentId,
        isStreaming: true,
      };
      addMessage(aiMessage);

      // 응답 스트리밍
      if (!sessionToUse) {
        console.error('Session is null, cannot stream message');
        setIsTyping(false);
        setActiveAgent(null);
        return;
      }

      await vertexAIService.streamMessage(
        extractSessionId(sessionToUse.name),
        messageText,
        // onToken: 스트리밍 메시지에 텍스트 추가
        (content: string) => {
          updateStreamingMessage(aiMessageId, content);
        },
        // onToolCall: 도구 호출 처리 (로깅 또는 표시 가능)
        (name: string, args: Record<string, unknown>) => {
          console.log('Tool call:', name, args);
        },
        // onToolResult: 도구 결과 처리 (로깅 또는 표시 가능)
        (name: string, response: Record<string, unknown>) => {
          console.log('Tool result:', name, response);
        },
        // onComplete: 스트리밍 완료
        () => {
          setIsTyping(false);
          setActiveAgent(null);
        },
        // onError: 에러 처리
        (error: Error) => {
          console.error('Streaming error:', error);
          setIsTyping(false);
          setActiveAgent(null);
          // 에러 메시지 추가
          const errorMessage: ChatMessage = {
            id: (Date.now() + 2).toString(),
            content:
              'Sorry, I encountered an error while processing your request. Please try again.',
            type: 'ai',
            timestamp: new Date(),
            agentId,
          };
          addMessage(errorMessage);
        },
      );
    } catch (error) {
      console.error('Send message error:', error);
      setIsTyping(false);
      setActiveAgent(null);
    }
  }, [
    inputValue,
    activeSession,
    determineAgent,
    setIsFirstMessage,
    setActiveAgent,
    addMessage,
    updateStreamingMessage,
    setIsTyping,
    setActiveSession,
    addSession,
    setSessions,
    clear,
    queryClient,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    // 텍스트에어리어 자동 크기 조정
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
  };

  return (
    <>
      {/* 타이핑 표시기 */}
      {isTyping && (
        <div className="mx-0 w-full max-w-2xl px-4 md:px-6 lg:max-w-4xl lg:px-8 xl:max-w-5xl">
          <div className="flex gap-3 py-4">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-xs font-semibold md:h-8 md:w-8 md:text-sm">
              AI
            </div>
            <div className="flex gap-1 py-2">
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted"></div>
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted [animation-delay:0.2s]"></div>
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted [animation-delay:0.4s]"></div>
            </div>
          </div>
        </div>
      )}

      {/* 입력 영역 */}
      <div className="bg-bg-primary p-4 md:p-6">
        <div className="input-wrapper relative mx-auto max-w-2xl rounded-2xl border border-border-color bg-bg-secondary px-3 py-2.5 transition-all duration-200 focus-within:border-accent-primary md:rounded-3xl md:px-4 md:py-3 lg:max-w-4xl xl:max-w-5xl">
          <textarea
            ref={textareaRef}
            id="messageInput"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="font-inherit max-h-48 min-h-6 w-full resize-none border-none bg-transparent py-1 pr-9 text-sm leading-relaxed text-text-primary outline-none placeholder:text-text-muted md:pr-10 md:text-base lg:text-lg"
            placeholder="Ask anything about markets, stocks, or investment strategies..."
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim()}
            className="absolute bottom-1/2 right-2.5 flex h-7 w-7 translate-y-1/2 transform cursor-pointer items-center justify-center rounded-full border-none bg-accent-gradient text-white transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-accent-primary/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 md:right-3 md:h-8 md:w-8"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
