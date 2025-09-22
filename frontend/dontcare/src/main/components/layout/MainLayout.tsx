import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { MainContent } from './MainContent';
import { AgentsSidebar } from './AgentsSidebar';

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