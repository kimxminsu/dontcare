import { useEffect } from 'react';
import { useMainStore } from '@/main/stores/mainStore';
import { vertexAIService } from '@/main/services/vertexAiService';
import type { Session } from '@/main/types/main.types';

interface ChatHistoryProps {
  chatHistory: Array<{
    title: string;
    items: Array<{
      id: string | number;
      title: string;
      isActive: boolean;
    }>;
  }>;
}

// Helper function to group sessions by time period
function groupSessionsByTime(sessions: Session[]): Array<{ title: string; items: Session[] }> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const groups = {
    today: [] as Session[],
    yesterday: [] as Session[],
    thisWeek: [] as Session[],
    older: [] as Session[],
  };

  sessions.forEach((session) => {
    const sessionDate = session.createdAt ? new Date(session.createdAt) : new Date();

    if (sessionDate >= today) {
      groups.today.push(session);
    } else if (sessionDate >= yesterday) {
      groups.yesterday.push(session);
    } else if (sessionDate >= weekAgo) {
      groups.thisWeek.push(session);
    } else {
      groups.older.push(session);
    }
  });

  const result = [];
  if (groups.today.length > 0) result.push({ title: '오늘', items: groups.today });
  if (groups.yesterday.length > 0) result.push({ title: '어제', items: groups.yesterday });
  if (groups.thisWeek.length > 0) result.push({ title: '이번 주', items: groups.thisWeek });
  if (groups.older.length > 0) result.push({ title: '이전', items: groups.older });

  return result;
}

export function ChatHistory({ chatHistory }: ChatHistoryProps) {
  const { sessions, activeSession, setSessions, loadSessionMessages, isLoading } = useMainStore();

  // Load sessions on component mount
  useEffect(() => {
    const loadSessions = async () => {
      try {
        const sessionList = await vertexAIService.listSessions();
        setSessions(sessionList);
      } catch (error) {
        console.error('Failed to load sessions:', error);
      }
    };

    loadSessions();
  }, [setSessions]);

  const handleSessionClick = async (sessionId: string) => {
    if (isLoading) return;

    try {
      await loadSessionMessages(sessionId);
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  };

  // Use real sessions if available, otherwise fall back to mock data
  const sessionGroups = sessions.length > 0 ? groupSessionsByTime(sessions) : [];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 md:px-4 md:py-4">
      {isLoading && (
        <div className="mb-4 px-2 text-xs text-text-muted md:text-sm">Loading sessions...</div>
      )}

      {/* Real sessions */}
      {sessionGroups.map((group, index) => (
        <div key={index} className="mb-4 md:mb-6">
          <div className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted md:mb-2 md:px-2">
            {group.title}
          </div>
          {group.items.map((session) => (
            <div
              key={session.id}
              onClick={() => handleSessionClick(session.id)}
              className={`mb-0.5 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-md px-2.5 py-2 text-xs transition-all duration-200 md:px-3 md:py-2.5 md:text-sm ${
                activeSession?.id === session.id
                  ? 'bg-bg-tertiary text-text-primary'
                  : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
              }`}
            >
              {session.displayName}
            </div>
          ))}
        </div>
      ))}

      {/* Fallback to mock data if no real sessions */}
      {sessions.length === 0 &&
        !isLoading &&
        chatHistory.map((section, index) => (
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
  );
}
