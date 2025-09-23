import { WelcomeScreen } from '@/main/components/features/WelcomeScreen';
import { ChatInterface } from '@/main/components/features/ChatInterface';
import { ChatMessages } from '@/main/components/features/ChatMessages';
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

      <div className="flex min-h-0 flex-1 flex-col gap-3 md:gap-4 lg:gap-5">
        {isFirstMessage ? <WelcomeScreen /> : <ChatMessages messages={messages} />}
      </div>

      <ChatInterface />
    </div>
  );
}
