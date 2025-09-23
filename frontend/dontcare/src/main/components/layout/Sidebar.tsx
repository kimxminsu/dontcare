import { useMainStore } from '@/main/stores/mainStore';
import { UserProfile } from './UserProfile';

interface SidebarProps {
  isCollapsed: boolean;
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  const { user, chatHistory } = useMainStore();

  return (
    <div
      className={`z-100 w-70 relative flex flex-shrink-0 flex-col border-r border-border-color bg-bg-secondary transition-all duration-300 ${
        isCollapsed ? '-ml-70' : ''
      } max-[1200px]:hidden`}
    >
      {/* 사이드바 헤더 */}
      <div className="border-b border-border-color px-4 pb-4 pt-12 md:px-6 md:pb-6 md:pt-16 lg:pt-20">
        <div className="mb-3 flex items-center gap-2 md:mb-4 md:gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-gradient text-base font-black md:h-8 md:w-8 md:text-lg">
            D
          </div>
          <span className="text-lg font-bold tracking-tight md:text-xl">Don&apos;t Care</span>
        </div>
        <button className="w-full cursor-pointer rounded-lg border-none bg-accent-gradient px-4 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-primary/30 md:px-5 md:py-3 md:text-sm">
          + New Chat
        </button>
      </div>

      {/* 채팅 기록 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 md:px-4 md:py-4">
        {chatHistory.map((section, index) => (
          <div key={index} className="mb-4 md:mb-6">
            <div className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted md:mb-2 md:px-2">
              {section.title}
            </div>
            {section.items.map((item) => (
              <div
                key={item.id}
                className={`mb-0.5 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-md px-2.5 py-2 text-xs transition-all duration-200 md:px-3 md:py-2.5 md:text-sm ${
                  item.isActive
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                }`}
              >
                {item.title}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* 사용자 프로필 섹션 */}
      <UserProfile user={user} />
    </div>
  );
}
