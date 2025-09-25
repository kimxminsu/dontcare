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
   * 세션이 유효한지 검증
   */
  const isValidSession = useCallback((session: typeof activeSession) => {
    if (!session) return false;
    if (!session.name) return false;
    if (!session.displayName) return false;

    // 세션 ID 추출 가능성 확인
    const sessionId = extractSessionId(session.name);
    if (!sessionId) return false;

    return true;
  }, []);

  /**
   * 세션 복구 시도
   */
  const recoverSession = useCallback(
    async (sessionId: string) => {
      if (isSessionLoading) return; // 이미 로딩 중이면 중복 요청 방지
      if (retryCountRef.current >= maxRetries) return; // 최대 재시도 횟수 초과

      try {
        retryCountRef.current++;
        console.log(
          `[useSessionSync] 세션 복구 시도 (${retryCountRef.current}/${maxRetries}): ${sessionId}`,
        );

        await loadSessionMessages(sessionId);

        // 복구 성공 시 재시도 카운터 리셋
        retryCountRef.current = 0;
        console.log(`[useSessionSync] 세션 복구 성공: ${sessionId}`);
      } catch (error) {
        console.error(`[useSessionSync] 세션 복구 실패: ${sessionId}`, error);

        if (retryCountRef.current >= maxRetries) {
          setSessionLoadError('세션을 복구할 수 없습니다. 새로운 채팅을 시작해 주세요.');
        }
      }
    },
    [isSessionLoading, loadSessionMessages, setSessionLoadError, maxRetries],
  );

  /**
   * 세션 상태 모니터링 및 검증
   */
  useEffect(() => {
    if (!activeSession) {
      lastValidationRef.current = null;
      retryCountRef.current = 0;
      return;
    }

    const sessionId = extractSessionId(activeSession.name);

    // 이미 검증한 세션이면 스킵
    if (lastValidationRef.current === sessionId) {
      return;
    }

    // 세션 유효성 검사
    if (!isValidSession(activeSession)) {
      console.warn('[useSessionSync] 무효한 세션 감지:', activeSession);

      if (sessionId) {
        recoverSession(sessionId);
      } else {
        setSessionLoadError('유효하지 않은 세션입니다.');
      }
      return;
    }

    // 검증 완료한 세션으로 기록
    lastValidationRef.current = sessionId;
    retryCountRef.current = 0;

    console.log(`[useSessionSync] 세션 검증 완료: ${sessionId}`);
  }, [
    activeSession,
    loadSessionMessages,
    isSessionLoading,
    setSessionLoadError,
    isValidSession,
    recoverSession,
  ]);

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
