import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { ChatMessage } from '@/main/types/main.types';
import { decodeHtmlEntities } from '@/shared/lib/utils';
import { useMainStore } from '@/main/stores/mainStore';
import { AgentPreparationLoader } from '@/main/components/ui/AgentPreparationLoader';
import { SessionPreparationLoader } from '@/main/components/ui/SessionPreparationLoader';

interface ChatMessagesProps {
  messages: ChatMessage[];
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  const { isPreparingResponse, isTyping } = useMainStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [previousMessages, setPreviousMessages] = useState<ChatMessage[]>([]);
  const [userHasScrolled, setUserHasScrolled] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);

  // 현재 스트리밍 중인 AI 메시지 찾기 (2단계 조건 판별용)
  const getCurrentAiMessage = () => {
    const aiMessages = messages.filter((msg) => msg.type === 'ai');
    return aiMessages[aiMessages.length - 1] || null;
  };

  // 메시지 ref를 설정하는 함수
  const setMessageRef = (element: HTMLDivElement | null, messageId: string) => {
    if (element) {
      messageRefs.current.set(messageId, element);
    } else {
      messageRefs.current.delete(messageId);
    }
  };

  // 스마트 스크롤 함수: 메시지 타입과 뷰포트를 고려한 최적 스크롤 위치 계산
  const scrollToMessage = (messageId: string, messageType: 'user' | 'ai') => {
    const messageElement = messageRefs.current.get(messageId);
    const container = scrollContainerRef.current;

    if (!messageElement || !container) return;

    setIsAutoScrolling(true);

    const containerHeight = container.clientHeight;
    const messageOffsetTop = messageElement.offsetTop;
    const paddingTop = window.innerWidth >= 768 ? 24 : 16;

    let targetScrollTop;

    if (messageType === 'user') {
      // 사용자 메시지: 메시지가 채팅 영역 상단 근처에 위치하되, AI 답변 공간 고려
      const bufferSpace = Math.min(containerHeight * 0.2, 150); // 20% 또는 최대 150px
      targetScrollTop = messageOffsetTop - paddingTop - bufferSpace;
    } else {
      // AI 메시지: AI 답변 시작이 잘 보이도록 조정
      const optimalPosition = Math.min(containerHeight * 0.15, 100); // 15% 또는 최대 100px
      targetScrollTop = messageOffsetTop - paddingTop - optimalPosition;
    }

    // 최소값 보정 (음수 방지)
    targetScrollTop = Math.max(0, targetScrollTop);

    container.scrollTo({
      top: targetScrollTop,
      behavior: 'smooth',
    });

    // 스크롤 완료 후 auto scrolling 상태 해제
    setTimeout(() => {
      setIsAutoScrolling(false);
    }, 500);
  };

  // 새로운 메시지가 추가되었을 때 스마트 스크롤 적용
  useEffect(() => {
    if (messages.length > previousMessages.length) {
      // 새로 추가된 메시지들 찾기
      const newMessages = messages.slice(previousMessages.length);

      if (!userHasScrolled) {
        // 새로운 사용자 메시지 우선 처리
        const newUserMessage = newMessages.find((msg) => msg.type === 'user');
        if (newUserMessage) {
          scrollToMessage(newUserMessage.id, 'user');
        } else {
          // AI 메시지만 추가된 경우
          const newAIMessage = newMessages.find((msg) => msg.type === 'ai');
          if (newAIMessage) {
            scrollToMessage(newAIMessage.id, 'ai');
          }
        }
      }
    }
    setPreviousMessages(messages);
  }, [messages, previousMessages, userHasScrolled]);

  // 사용자의 수동 스크롤 감지
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (!isAutoScrolling) {
        setUserHasScrolled(true);
        // 사용자가 맨 아래로 스크롤하면 다시 자동 스크롤 활성화
        const isAtBottom =
          container.scrollHeight - container.scrollTop - container.clientHeight < 10;
        if (isAtBottom) {
          setUserHasScrolled(false);
        }
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [isAutoScrolling]);

  return (
    <div ref={scrollContainerRef} className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-6">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 md:gap-5 lg:max-w-4xl lg:gap-6 xl:max-w-5xl">
        {messages.map((message) => (
          <div
            key={message.id}
            ref={(element) => setMessageRef(element, message.id)}
            className="flex animate-slide-up flex-col gap-3"
          >
            {message.type === 'user' ? (
              <div className="flex justify-end">
                <div className="max-w-[70%] rounded-2xl rounded-br-sm bg-bg-user-message px-3 py-2 text-sm leading-relaxed text-white md:px-4 md:py-3 md:text-base lg:text-lg">
                  {decodeHtmlEntities(message.content)}
                </div>
              </div>
            ) : (
              <div className="flex gap-3 py-4">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-xs font-semibold md:h-8 md:w-8 md:text-sm">
                  AI
                </div>
                <div className="flex-1 text-sm leading-[1.6] text-text-primary md:text-base md:leading-[1.7] lg:text-lg">
                  <div className="prose prose-sm dark:prose-invert md:prose-base lg:prose-lg max-w-none">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="mb-2 ml-4 list-disc">{children}</ul>,
                        ol: ({ children }) => (
                          <ol className="mb-2 ml-4 list-decimal">{children}</ol>
                        ),
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        code: ({ children }) => (
                          <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-sm dark:bg-gray-800">
                            {children}
                          </code>
                        ),
                        pre: ({ children }) => (
                          <pre className="mb-2 overflow-x-auto rounded-lg bg-gray-100 p-3 text-sm dark:bg-gray-800">
                            {children}
                          </pre>
                        ),
                        h1: ({ children }) => (
                          <h1 className="mb-2 text-xl font-bold">{children}</h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="mb-2 text-lg font-bold">{children}</h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="mb-2 text-base font-bold">{children}</h3>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="mb-2 border-l-4 border-gray-300 pl-4 italic dark:border-gray-600">
                            {children}
                          </blockquote>
                        ),
                      }}
                    >
                      {decodeHtmlEntities(message.content)}
                    </ReactMarkdown>

                    {/* 인라인 타이핑 표시기 - 스트리밍 중인 메시지에만 표시 */}
                    {message.isStreaming && (
                      <span className="ml-1 inline-flex gap-1 align-middle">
                        <span className="h-1 w-1 animate-typing rounded-full bg-text-muted"></span>
                        <span className="h-1 w-1 animate-typing rounded-full bg-text-muted [animation-delay:0.2s]"></span>
                        <span className="h-1 w-1 animate-typing rounded-full bg-text-muted [animation-delay:0.4s]"></span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* 1단계: 세션 준비 로딩 UI */}
        {isPreparingResponse && !isTyping && (
          <div className="flex animate-slide-up flex-col gap-3">
            <div className="flex gap-3 py-4">
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-xs font-semibold md:h-8 md:w-8 md:text-sm">
                AI
              </div>
              <div className="flex-1">
                <SessionPreparationLoader isVisible={true} />
              </div>
            </div>
          </div>
        )}

        {/* 2단계: A2A 워크플로우 로딩 UI (SSE 시작 후 첫 응답 전까지) */}
        {isTyping &&
          (() => {
            const currentAiMessage = getCurrentAiMessage();
            return currentAiMessage?.content && currentAiMessage.content.length <= 50;
          })() && (
            <div className="flex animate-slide-up flex-col gap-3">
              <div className="flex gap-3 py-4">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-xs font-semibold md:h-8 md:w-8 md:text-sm">
                  AI
                </div>
                <div className="flex-1">
                  <AgentPreparationLoader isVisible={true} />
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
