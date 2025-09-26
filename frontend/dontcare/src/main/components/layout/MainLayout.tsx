import { useState } from 'react';
import { Sidebar } from '@/main/components/layout/Sidebar';
import { MainContent } from '@/main/components/layout/MainContent';
import { AgentMonitor } from '@/main/components/layout/AgentMonitor';
import { useSessionSync } from '@/main/hooks/useSessionSync';

export function MainLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // 세션 동기화 모니터링
  useSessionSync();

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="font-system flex h-screen overflow-hidden bg-bg-primary text-text-primary">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggleSidebar={toggleSidebar} />
      <MainContent isSidebarCollapsed={isSidebarCollapsed} onToggleSidebar={toggleSidebar} />
      <div className="w-60 flex-shrink-0 overflow-y-auto border-l border-border-color bg-bg-secondary p-4 max-[1200px]:hidden">
        <AgentMonitor
          sseEndpoint="/stream/run_sse"
          autoConnect={true}
          showConnectionStatus={true}
        />
      </div>
    </div>
  );
}
