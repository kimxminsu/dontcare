import { useState } from 'react';
import { Sidebar } from '@/main/components/layout/Sidebar';
import { MainContent } from '@/main/components/layout/MainContent';
import { AgentsSidebar } from '@/main/components/layout/AgentsSidebar';

export function MainLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(prev => !prev);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary text-text-primary font-system">
      <Sidebar isCollapsed={isSidebarCollapsed} />
      <MainContent
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={toggleSidebar}
      />
      <AgentsSidebar />
    </div>
  );
}