import { useState } from 'react';
import { useMainStore } from '../../stores/mainStore';

interface SidebarProps {
  isCollapsed: boolean;
}

export function Sidebar({ isCollapsed }: SidebarProps) {
  const { user, chatHistory } = useMainStore();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(prev => !prev);
  };

  const showMyInfo = () => {
    alert(`My Information: ${user?.name}\nEmail: ${user?.email}\nAccount Type: Premium\nMember Since: 2023`);
    setIsProfileDropdownOpen(false);
  };

  const logout = () => {
    if (confirm('Are you sure you want to log out?')) {
      alert('Logging out...');
    }
    setIsProfileDropdownOpen(false);
  };

  return (
    <div className={`w-80 bg-bg-secondary border-r border-border-color flex flex-col transition-all duration-300 relative z-100 flex-shrink-0 ${
      isCollapsed ? '-ml-80' : ''
    } max-xl:hidden`}>
      {/* Sidebar Header */}
      <div className="pt-[70px] pb-6 px-6 border-b border-border-color">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-accent-gradient rounded-lg flex items-center justify-center font-black text-lg">
            D
          </div>
          <span className="text-xl font-bold tracking-tight">Don&apos;t Care</span>
        </div>
        <button className="w-full py-3 px-5 bg-accent-gradient border-none rounded-lg text-white text-sm font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-primary/30">
          + New Chat
        </button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto py-4 px-4 min-h-0">
        {chatHistory.map((section, index) => (
          <div key={index} className="mb-6">
            <div className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 px-2">
              {section.title}
            </div>
            {section.items.map((item) => (
              <div
                key={item.id}
                className={`py-2.5 px-3 rounded-md cursor-pointer transition-all duration-200 mb-0.5 text-sm whitespace-nowrap overflow-hidden text-ellipsis ${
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

      {/* User Profile Section */}
      <div className="p-4 border-t border-border-color bg-bg-secondary relative">
        {/* Profile Dropdown */}
        {isProfileDropdownOpen && (
          <div className="absolute bottom-full left-4 right-4 bg-bg-chat border border-border-color rounded-lg p-2 mb-2 shadow-xl">
            <div
              className="py-2.5 px-3 rounded-md cursor-pointer transition-all duration-200 text-sm text-text-secondary hover:bg-bg-tertiary hover:text-text-primary flex items-center gap-2.5"
              onClick={showMyInfo}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              My Information
            </div>
            <div className="h-px bg-border-color my-2"></div>
            <div
              className="py-2.5 px-3 rounded-md cursor-pointer transition-all duration-200 text-sm text-text-secondary hover:bg-bg-tertiary hover:text-text-primary flex items-center gap-2.5"
              onClick={logout}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Log Out
            </div>
          </div>
        )}

        <button
          className="w-full flex items-center gap-3 p-2 bg-transparent border-none rounded-lg cursor-pointer transition-all duration-200 text-text-primary hover:bg-bg-tertiary"
          onClick={toggleProfileDropdown}
        >
          <div className="w-8 h-8 bg-accent-gradient rounded-full flex items-center justify-center font-semibold text-sm">
            {user?.avatar}
          </div>
          <div className="flex-1 text-left">
            <div className="text-sm font-semibold">{user?.name}</div>
            <div className="text-xs text-text-muted">{user?.email}</div>
          </div>
        </button>
      </div>
    </div>
  );
}