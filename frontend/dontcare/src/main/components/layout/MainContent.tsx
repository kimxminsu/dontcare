import { WelcomeScreen } from '../features/WelcomeScreen';
import { ChatInterface } from '../features/ChatInterface';
import { useMainStore } from '../../stores/mainStore';

interface MainContentProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function MainContent({ onToggleSidebar }: MainContentProps) {
  const { isFirstMessage, messages } = useMainStore();

  return (
    <div className="flex-1 flex flex-col bg-bg-primary transition-all duration-300 min-w-0">
      {/* Sidebar Toggle Button */}
      <button
        className="fixed left-5 top-5 z-[1000] w-9 h-9 bg-bg-tertiary border border-border-color rounded-lg cursor-pointer flex items-center justify-center text-text-secondary transition-all duration-200 hover:bg-bg-chat hover:border-accent-primary hover:text-text-primary max-xl:hidden"
        onClick={onToggleSidebar}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      <div className="flex-1 overflow-y-auto pt-20 pb-8 px-6 flex flex-col gap-4 min-h-0">
        {isFirstMessage ? (
          <WelcomeScreen />
        ) : (
          <div className="w-full max-w-3xl mx-0 flex flex-col gap-6">
            {messages.map((message) => (
              <div key={message.id} className="flex flex-col gap-3 animate-slide-up">
                {message.type === 'user' ? (
                  <div className="flex justify-end">
                    <div className="max-w-[70%] py-3 px-4 bg-bg-user-message text-white rounded-2xl rounded-br-sm text-[15px] leading-relaxed">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3 py-4">
                    <div className="w-8 h-8 bg-accent-gradient rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                      AI
                    </div>
                    <div className="flex-1 text-text-primary text-[15px] leading-[1.7]">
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