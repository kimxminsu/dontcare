import { useState } from 'react';
import { useMainStore } from '@/main/stores/mainStore';

interface SidebarProps {
  isCollapsed: boolean;
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  const { user, chatHistory } = useMainStore();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen((prev) => !prev);
  };

  const showMyInfo = () => {
    alert(
      `My Information: ${user?.name}\nEmail: ${user?.email}\nAccount Type: Premium\nMember Since: 2023`,
    );
    setIsProfileDropdownOpen(false);
  };

  const logout = () => {
    if (confirm('Are you sure you want to log out?')) {
      alert('Logging out...');
    }
    setIsProfileDropdownOpen(false);
  };

  return (
    <div
      className={`z-100 w-70 relative flex flex-shrink-0 flex-col border-r border-border-color bg-bg-secondary transition-all duration-300 ${
        isCollapsed ? '-ml-70' : ''
      } max-[1200px]:hidden`}
    >
      {/* 사이드바 헤더 */}
      <div className="border-b border-border-color px-4 md:px-6 pb-4 md:pb-6 pt-12 md:pt-16 lg:pt-20">
        <div className="mb-3 md:mb-4 flex items-center gap-2 md:gap-3">
          <div className="flex h-7 w-7 md:h-8 md:w-8 items-center justify-center rounded-lg bg-accent-gradient text-base md:text-lg font-black">
            D
          </div>
          <span className="text-lg md:text-xl font-bold tracking-tight">Don&apos;t Care</span>
        </div>
        <button className="w-full cursor-pointer rounded-lg border-none bg-accent-gradient px-4 py-2.5 md:px-5 md:py-3 text-xs md:text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-primary/30">
          + New Chat
        </button>
      </div>

      {/* 채팅 기록 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 md:px-4 py-3 md:py-4">
        {chatHistory.map((section, index) => (
          <div key={index} className="mb-4 md:mb-6">
            <div className="mb-1.5 md:mb-2 px-1.5 md:px-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
              {section.title}
            </div>
            {section.items.map((item) => (
              <div
                key={item.id}
                className={`mb-0.5 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-md px-2.5 md:px-3 py-2 md:py-2.5 text-xs md:text-sm transition-all duration-200 ${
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
      <div className="relative border-t border-border-color bg-bg-secondary p-3 md:p-4">
        {/* 프로필 드롭다운 */}
        {isProfileDropdownOpen && (
          <div className="absolute bottom-full left-3 right-3 md:left-4 md:right-4 mb-2 rounded-lg border border-border-color bg-bg-chat p-2 shadow-xl">
            <div
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-text-secondary transition-all duration-200 hover:bg-bg-tertiary hover:text-text-primary"
              onClick={showMyInfo}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              My Information
            </div>
            <div className="my-2 h-px bg-border-color"></div>
            <div
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-text-secondary transition-all duration-200 hover:bg-bg-tertiary hover:text-text-primary"
              onClick={logout}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Log Out
            </div>
          </div>
        )}

        <button
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent p-2 text-text-primary transition-all duration-200 hover:bg-bg-tertiary"
          onClick={toggleProfileDropdown}
        >
          <div className="flex h-7 w-7 md:h-8 md:w-8 items-center justify-center rounded-full bg-accent-gradient text-xs md:text-sm font-semibold">
            {user?.avatar}
          </div>
          <div className="flex-1 text-left">
            <div className="text-xs md:text-sm font-semibold">{user?.name}</div>
            <div className="text-xs text-text-muted">{user?.email}</div>
          </div>
        </button>
      </div>
    </div>
  );
}
