import { useState, useEffect, useRef } from 'react';

// A2A 워크플로우 4단계 메시지
const PREPARATION_MESSAGES = [
  // 1단계: 초기 분석 (Root Agent 분석)
  '비서 실장이 요청사항을 검토하고 있습니다...',
  '질문의 핵심을 파악하고 있습니다...',
  '최적의 분석 전략을 수립 중입니다...',
  '어떤 전문가들이 필요한지 판단하고 있습니다...',

  // 2단계: 에이전트 배정 (Task Assignment)
  '재무분석팀에 작업을 요청했습니다...',
  '시장분석 전문가를 투입하고 있습니다...',
  '뉴스 분석팀이 최신 정보를 수집 중입니다...',
  '리스크 분석가가 위험요소를 점검하고 있습니다...',
  '여러 전문팀이 동시에 작업을 시작했습니다...',

  // 3단계: 정보 수집 (Data Gathering)
  '재무제표 데이터를 분석하고 있습니다...',
  '시장 동향과 기술적 지표를 확인 중입니다...',
  '관련 뉴스와 시장 sentiment를 조사하고 있습니다...',
  '포트폴리오 리스크를 계산하고 있습니다...',
  '다각도로 데이터를 수집하고 있습니다...',

  // 4단계: 종합 분석 (Synthesis)
  '전문가들의 의견을 종합하고 있습니다...',
  '최종 분석 결과를 정리 중입니다...',
  '핵심 인사이트를 도출하고 있습니다...',
  '맞춤형 답변을 준비하고 있습니다...',
];

const MESSAGE_DURATION = 3500; // 3.5초
const FADE_DURATION = 300; // 0.3초

/**
 * A2A 에이전트 준비 상태를 관리하는 커스텀 훅
 * - 메시지 순환 로직
 * - 페이드 인/아웃 애니메이션 상태
 * - 자동 정리 기능
 */
export function useAgentPreparation(isActive: boolean) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isTextVisible, setIsTextVisible] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 자동 메시지 순환 관리
  useEffect(() => {
    if (!isActive) {
      // 비활성화 시 정리
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setCurrentMessageIndex(0);
      setIsTextVisible(true);
      return;
    }

    // 활성화 시 메시지 순환 시작
    intervalRef.current = setInterval(() => {
      // 페이드 아웃
      setIsTextVisible(false);

      // 페이드 아웃 완료 후 메시지 변경
      timeoutRef.current = setTimeout(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % PREPARATION_MESSAGES.length);
        setIsTextVisible(true); // 페이드 인
      }, FADE_DURATION);
    }, MESSAGE_DURATION);

    // 정리 함수
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isActive]);

  // 현재 메시지 반환
  const getCurrentMessage = () => PREPARATION_MESSAGES[currentMessageIndex];

  return {
    currentMessage: getCurrentMessage(),
    isTextVisible,
    messageCount: PREPARATION_MESSAGES.length,
  };
}
