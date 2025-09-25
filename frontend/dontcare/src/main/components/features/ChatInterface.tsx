import React from 'react';
import { useChatInput } from '@/main/hooks/useChatInput';
import { useMessageSending } from '@/main/hooks/useMessageSending';
import { useSessionManager } from '@/main/hooks/useSessionManager';
import { SessionLoadingIndicator } from '@/main/components/ui/SessionLoadingIndicator';
import { SessionRecoveryNotification } from '@/main/components/ui/SessionRecoveryNotification';

export function ChatInterface() {
  // 커스텀 훅에서 입력 관련 로직 가져오기
  const { inputValue, textareaRef, handleInputChange } = useChatInput();

  // 커스텀 훅에서 메시지 전송 로직 가져오기
  const { sendMessage } = useMessageSending();

  // 세션 관리 관련 로직
  const {
    isSessionLoading,
    sessionLoadError,
    isTyping,
    sessionId,
    sessionName,
    isRecovering,
    recoveryAttempt,
    showNotification,
    handleRetry,
    handleCreateNew,
    handleDismiss,
  } = useSessionManager();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue.trim());
    }
  };

  const handleSendClick = () => {
    sendMessage(inputValue.trim());
  };

  return (
    <>
      {/* ✅ 세션 로딩 인디케이터 - 화면 중앙에 위치 */}
      {isSessionLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md">
            <SessionLoadingIndicator
              sessionName={sessionName}
              isVisible={isSessionLoading}
              showProgress={true}
            />
          </div>
        </div>
      )}

      {/* ✅ 세션 복구 알림 */}
      {showNotification && (
        <div className="mx-0 w-full max-w-2xl px-4 md:px-6 lg:max-w-4xl lg:px-8 xl:max-w-5xl">
          <SessionRecoveryNotification
            sessionId={sessionId || ''}
            sessionName={sessionName}
            isRecovering={isRecovering}
            recoveryAttempt={recoveryAttempt}
            maxRetries={3}
            onRetry={handleRetry}
            onCreateNew={handleCreateNew}
            onDismiss={handleDismiss}
            autoHide={false}
          />
        </div>
      )}


      {/* ✅ 개선된 에러 메시지 (세션 관련 에러는 위의 알림으로 처리) */}
      {sessionLoadError && !showNotification && (
        <div className="mx-0 w-full max-w-2xl px-4 md:px-6 lg:max-w-4xl lg:px-8 xl:max-w-5xl">
          <div className="mb-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            <div className="flex items-center">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {sessionLoadError}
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
            disabled={isSessionLoading || isTyping}
            className="font-inherit max-h-48 min-h-6 w-full resize-none border-none bg-transparent py-1 pr-9 text-sm leading-relaxed text-text-primary outline-none placeholder:text-text-muted disabled:opacity-50 md:pr-10 md:text-base lg:text-lg"
            placeholder={
              isSessionLoading
                ? '세션을 불러오는 중...'
                : '주식이나 투자에 대해 궁금한 것을 물어보세요...'
            }
            rows={1}
          />
          <button
            onClick={handleSendClick}
            disabled={!inputValue.trim() || isSessionLoading || isTyping}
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
