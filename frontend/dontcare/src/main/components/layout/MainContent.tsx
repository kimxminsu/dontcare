import { WelcomeScreen } from '@/main/components/features/WelcomeScreen';
import { ChatInterface } from '@/main/components/features/ChatInterface';
import { useMainStore } from '@/main/stores/mainStore';

interface MainContentProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function MainContent({ onToggleSidebar }: MainContentProps) {
  const { isFirstMessage, messages } = useMainStore();

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-bg-primary transition-all duration-300">
      {/* 사이드바 토글 버튼 */}
      <button
        className="fixed left-5 top-5 z-[1000] flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-color bg-bg-tertiary text-text-secondary transition-all duration-200 hover:border-accent-primary hover:bg-bg-chat hover:text-text-primary max-[1200px]:hidden"
        onClick={onToggleSidebar}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-8 pt-20 max-[1200px]:pb-[220px]">
        {isFirstMessage ? (
          <WelcomeScreen />
        ) : (
          <div className="mx-0 flex w-full max-w-3xl flex-col gap-6">
            {messages.map((message) => (
              <div key={message.id} className="flex animate-slide-up flex-col gap-3">
                {message.type === 'user' ? (
                  <div className="flex justify-end">
                    <div className="max-w-[70%] rounded-2xl rounded-br-sm bg-bg-user-message px-4 py-3 text-[15px] leading-relaxed text-white">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3 py-4">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-sm font-semibold">
                      AI
                    </div>
                    <div className="flex-1 text-[15px] leading-[1.7] text-text-primary">
                      {message.content}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ChatInterface />
    </div>
  );
}
