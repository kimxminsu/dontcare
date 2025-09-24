import { useCallback, useState } from 'react';
import { useMainStore } from '@/main/stores/mainStore';
import { vertexAIService } from '@/main/services/vertexAiService';

export function useSessionActions() {
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  const { activeSession, loadSessionMessages, startNewChat } = useMainStore();

  const handleSessionClick = useCallback(
    async (sessionId: string) => {
      // Block if session is being deleted
      if (deletingSessionId === sessionId) {
        return;
      }

      // Block if already loading
      const { isLoading } = useMainStore.getState();
      if (isLoading) return;

      try {
        await loadSessionMessages(sessionId);
      } catch (error) {
        console.error('Failed to load session:', error);
      }
    },
    [deletingSessionId, loadSessionMessages],
  );

  const handleDeleteSession = useCallback(
    async (sessionId: string) => {
      // Prevent multiple simultaneous deletions
      if (deletingSessionId) {
        return;
      }

      setDeletingSessionId(sessionId);

      try {
        // Check if deleting active session
        const isActiveSession =
          activeSession?.name && activeSession.name.split('/').pop() === sessionId;

        // Delete session from backend
        await vertexAIService.deleteSession(sessionId);

        // Navigate to WelcomeScreen if active session deleted
        if (isActiveSession) {
          startNewChat();
        }

        // Refresh session list (handled by useSessionsInfiniteQuery)
        // Note: This will be handled by the component that uses this hook
      } catch (error) {
        console.error('Failed to delete session:', error);
        throw error; // Re-throw to let modal handle error state
      } finally {
        setDeletingSessionId(null);
      }
    },
    [deletingSessionId, activeSession, startNewChat],
  );

  const isDeleting = useCallback(
    (sessionId: string) => {
      return deletingSessionId === sessionId;
    },
    [deletingSessionId],
  );

  return {
    handleSessionClick,
    handleDeleteSession,
    isDeleting,
    isDeletingAny: deletingSessionId !== null,
  };
}
