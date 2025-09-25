import { useEffect, useRef, useCallback } from 'react';
import { useMainStore } from '@/main/stores/mainStore';
import { extractSessionId } from '@/main/services/vertexAiService';

/**
 * 세션 상태 동기화를 보장하는 커스텀 훅
 * - 세션 무결성 검증
 * - 비정상 상태 감지 및 복구
 * - 세션 상태 변화 모니터링
 */
export function useSessionSync() {
  const {
    activeSession,
    loadSessionMessages,
    isSessionLoading,
    sessionLoadError,
    setSessionLoadError,
  } = useMainStore();

  const lastValidationRef = useRef<string | null>(null);
  const retryCountRef = useRef<number>(0);
  const maxRetries = 2;

  /**
   * 세션이 유효한지 검증 (✅ 개선된 관대한 검증 로직)
   */
  const isValidSession = useCallback((session: typeof activeSession) => {
    if (!session) return false;

    // ✅ 세션 ID 추출을 우선으로 검증 (name이 없어도 복구 가능한 경우 허용)
    const sessionId = extractSessionId(session.name);
    if (!sessionId) {
      console.warn('[useSessionSync] No extractable session ID found:', session);
      return false;
    }

    // ✅ name이 없지만 sessionId가 추출 가능하면 복구 가능한 상태로 판단
    if (!session.name && sessionId) {
      console.warn(
        '[useSessionSync] Missing name but sessionId exists, marking as recoverable:',
        sessionId,
      );
      return true;
    }

    // ✅ displayName이 없거나 'Session unknown'인 경우도 복구 가능으로 판단
    if (!session.displayName || session.displayName === 'Session unknown') {
      console.warn(
        '[useSessionSync] Missing or default displayName, but session is recoverable:',
        sessionId,
      );
      return true;
    }

    // ✅ 모든 필수 필드가 있는 정상 세션
    const isValid = !!(session.name && session.displayName && sessionId);
    if (isValid) {
      console.log('[useSessionSync] Session validation passed:', sessionId);
    }
    return isValid;
  }, []);

  /**
   * 세션 복구 시도 (✅ 개선된 복구 로직)
   */
  const recoverSession = useCallback(
    async (sessionId: string) => {
      if (isSessionLoading) {
        console.log('[useSessionSync] Recovery skipped - already loading session');
        return;
      }
      if (retryCountRef.current >= maxRetries) {
        console.warn('[useSessionSync] Recovery skipped - max retries exceeded');
        return;
      }

      try {
        retryCountRef.current++;
        console.log(
          `[useSessionSync] 🔄 Recovery attempt ${retryCountRef.current}/${maxRetries} for session: ${sessionId}`,
        );

        // ✅ 강제로 세션 재로드 시도
        await loadSessionMessages(sessionId);

        // ✅ 복구 성공 시 재시도 카운터 리셋 및 검증
        retryCountRef.current = 0;
        console.log(`[useSessionSync] ✅ Recovery successful: ${sessionId}`);

        // 복구 후 세션 유효성 재검증
        const currentSession = useMainStore.getState().activeSession;
        if (currentSession && extractSessionId(currentSession.name) === sessionId) {
          console.log('[useSessionSync] Recovery validation passed');
        } else {
          console.warn('[useSessionSync] Recovery validation failed - session mismatch');
        }
      } catch (error) {
        console.error(`[useSessionSync] ❌ Recovery failed for ${sessionId}:`, error);

        if (retryCountRef.current >= maxRetries) {
          console.error(
            '[useSessionSync] Max recovery attempts reached, falling back to graceful failure',
          );

          // ✅ 부드러운 실패 처리 - 에러를 숨기고 새 세션으로 전환
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          if (
            errorMessage.includes('404') ||
            errorMessage.includes('400') ||
            errorMessage.includes('410')
          ) {
            // 세션이 삭제되었거나 존재하지 않는 경우 - 조용히 새 채팅으로 전환
            console.log('[useSessionSync] Session not found, quietly starting new chat');
            setSessionLoadError(null);
            // 새 채팅 시작 (웰컴 화면으로 이동)
            const { startNewChat } = useMainStore.getState();
            startNewChat();
          } else {
            // 예상치 못한 에러인 경우만 사용자에게 표시
            setSessionLoadError('세션을 복구할 수 없습니다. 새로운 채팅을 시작해 주세요.');
          }
        }
      }
    },
    [isSessionLoading, loadSessionMessages, setSessionLoadError],
  );

  /**
   * 세션 상태 모니터링 및 검증 (✅ 무한 루프 방지 개선)
   */
  useEffect(() => {
    if (!activeSession) {
      lastValidationRef.current = null;
      retryCountRef.current = 0;
      return;
    }

    const sessionId = extractSessionId(activeSession.name);

    // ✅ 세션 ID가 없는 경우 조기 종료 (무한 루프 방지)
    if (!sessionId) {
      console.warn('[useSessionSync] No session ID extractable, clearing active session');
      setSessionLoadError('세션 ID를 찾을 수 없습니다.');
      return;
    }

    // ✅ 이미 검증한 세션이면 스킵 (무한 루프 방지의 핵심)
    if (lastValidationRef.current === sessionId) {
      return;
    }

    // ✅ 로딩 중이면 검증 건너뛰기 (무한 루프 방지)
    if (isSessionLoading) {
      console.log('[useSessionSync] Skipping validation - session loading in progress');
      return;
    }

    // 세션 유효성 검사
    if (!isValidSession(activeSession)) {
      console.warn('[useSessionSync] 무효한 세션 감지 - recovery 시도:', {
        sessionId,
        name: activeSession.name,
        displayName: activeSession.displayName,
      });

      // ✅ 복구 시도 전에 중복 실행 방지
      if (retryCountRef.current === 0) {
        recoverSession(sessionId);
      } else {
        console.log('[useSessionSync] Recovery already in progress, skipping');
      }
      return;
    }

    // ✅ 검증 완료한 세션으로 기록 (무한 루프 방지의 핵심)
    lastValidationRef.current = sessionId;
    retryCountRef.current = 0;

    console.log(`[useSessionSync] ✅ 세션 검증 완료: ${sessionId}`);
  }, [activeSession, isSessionLoading, setSessionLoadError, isValidSession, recoverSession]); // ✅ loadSessionMessages 의존성 제거로 무한 루프 방지

  /**
   * 에러 상태 모니터링
   */
  useEffect(() => {
    if (sessionLoadError) {
      console.error('[useSessionSync] 세션 에러 감지:', sessionLoadError);
    }
  }, [sessionLoadError]);

  /**
   * 컴포넌트 언마운트 시 정리
   */
  useEffect(() => {
    return () => {
      lastValidationRef.current = null;
      retryCountRef.current = 0;
    };
  }, []);

  return {
    isValidSession: activeSession ? isValidSession(activeSession) : false,
    canRetry: retryCountRef.current < maxRetries,
    retryCount: retryCountRef.current,
  };
}
