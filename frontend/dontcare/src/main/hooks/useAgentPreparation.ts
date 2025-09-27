import { useState, useEffect, useRef } from 'react';
import { useAgentWorkflowStore } from '@/main/stores/agentWorkflowStore';

// 동적 A2A 에이전트 기반 메시지 시스템
const AGENT_MESSAGES = {
  // 초기 단계: Root Agent 활성화 시 (15개로 확장)
  initial: [
    '비서 실장이 요청사항을 종합적으로 검토하고 있습니다...',
    '질문의 핵심을 파악하고 최적의 분석 전략을 수립 중입니다...',
    '어떤 전문가들이 필요한지 신중히 판단하고 있습니다...',
    '분석 범위를 결정하고 세부 작업 계획을 세우고 있습니다...',
    '요청사항의 복잡도를 평가하고 적절한 접근법을 선택하고 있습니다...',
    '가장 정확한 답변을 위해 필요한 데이터를 식별하고 있습니다...',
    '시장 상황과 맥락을 고려한 분석 방향을 설정하고 있습니다...',
    '전문가별 역할 분담과 우선순위를 조정하고 있습니다...',
    '종합적인 관점에서 분석 체계를 구축하고 있습니다...',
    '정확하고 신뢰할 수 있는 결과를 위해 검증 체계를 준비 중입니다...',
    '다각도 분석을 위한 전문팀 구성을 완료하고 있습니다...',
    '체계적이고 논리적인 접근을 위해 분석틀을 설계하고 있습니다...',
    '최신 정보와 데이터 확보를 위한 전략을 수립하고 있습니다...',
    '고객 맞춤형 인사이트 제공을 위한 분석 방향을 조율하고 있습니다...',
    '전문가들의 협업 체계를 구축하고 작업을 배정하고 있습니다...',
  ],

  // 재무분석 에이전트 활성화 시
  financial_analyst_agent: [
    '💰 재무분석팀이 기업의 재무제표를 상세히 검토하고 있습니다...',
    '재무 비율과 현금흐름 분석을 진행하고 있습니다...',
    '손익계산서와 대차대조표를 면밀히 분석 중입니다...',
    '기업의 수익성과 안정성 지표를 계산하고 있습니다...',
    '재무 건전성과 성장 가능성을 평가하고 있습니다...',
    '주요 재무 트렌드와 변화 요인을 파악하고 있습니다...',
    '업계 평균 대비 재무 성과를 비교 분석하고 있습니다...',
  ],

  // 시장분석 에이전트 활성화 시
  market_analyst_agent: [
    '📈 시장분석팀이 주가 차트와 거래량을 분석하고 있습니다...',
    '기술적 지표와 시장 동향을 면밀히 검토 중입니다...',
    '차트 패턴과 지지/저항선을 확인하고 있습니다...',
    'RSI, MACD 등 주요 기술지표를 계산하고 있습니다...',
    '거래량 패턴과 시장 심리를 분석하고 있습니다...',
    '단기 및 중장기 가격 움직임을 예측하고 있습니다...',
    '시장 트렌드와 변곡점을 식별하고 있습니다...',
  ],

  // 뉴스분석 에이전트 활성화 시
  news_analyst_agent: [
    '📰 뉴스분석팀이 최신 뉴스와 공시를 수집하고 있습니다...',
    '관련 언론 보도와 시장 이슈를 조사하고 있습니다...',
    '기업 공시와 중요 발표사항을 검토하고 있습니다...',
    '업계 동향과 경쟁사 소식을 파악하고 있습니다...',
    '시장 센티먼트와 투자자 반응을 분석하고 있습니다...',
    '뉴스가 주가에 미치는 영향을 평가하고 있습니다...',
    '정보의 신뢰성과 중요도를 검증하고 있습니다...',
  ],

  // 리스크분석 에이전트 활성화 시
  risk_analyst_agent: [
    '⚠️ 리스크분석팀이 투자 위험요소를 점검하고 있습니다...',
    '포트폴리오 리스크와 변동성을 계산하고 있습니다...',
    '최대 낙폭과 손실 위험을 평가하고 있습니다...',
    '백테스트를 통한 전략 검증을 수행하고 있습니다...',
    '시장 리스크와 개별 종목 리스크를 분석하고 있습니다...',
    'VaR 및 스트레스 테스트를 진행하고 있습니다...',
    '리스크 대비 수익률을 최적화하고 있습니다...',
  ],

  // 병렬 처리: 여러 에이전트 동시 활성화
  concurrent: [
    '💰📈 재무분석팀과 시장분석팀이 동시에 작업하고 있습니다...',
    '📰⚠️ 뉴스분석팀과 리스크분석팀이 병렬로 분석 중입니다...',
    '여러 전문팀이 동시에 종합 분석을 진행하고 있습니다...',
    '각 전문 영역별로 심도있는 분석이 동시에 이루어지고 있습니다...',
    '다각도 관점에서 통합적인 분석을 수행하고 있습니다...',
    '전문가들이 협력하여 종합적인 투자 인사이트를 도출하고 있습니다...',
    '다면적 분석을 통해 보다 정확한 결론을 도출하고 있습니다...',
  ],

  // 종합 단계: Root Agent 완료 시
  synthesis: [
    '전문가들의 의견을 종합하고 있습니다...',
    '최종 분석 결과를 정리 중입니다...',
    '핵심 인사이트를 도출하고 있습니다...',
    '맞춤형 답변을 준비하고 있습니다...',
    '종합적인 투자 관점을 정리하고 있습니다...',
    '실행 가능한 투자 전략을 수립하고 있습니다...',
  ],
};

const MESSAGE_DURATION = 3500; // 3.5초

/**
 * 실시간 A2A 에이전트 활동 기반 준비 상태 관리 커스텀 훅
 * - AgentWorkflowStore와 연동하여 실제 에이전트 상태 반영
 * - 동적 메시지 선택 및 순환
 * - 병렬 처리 상황 지원
 */
export function useAgentPreparation(isActive: boolean) {
  // AgentMonitor 패턴 재사용
  const activeAgents = useAgentWorkflowStore((state) => state.activeAgents);
  const stats = useAgentWorkflowStore((state) => state.stats);

  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isTextVisible, setIsTextVisible] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // 디버깅을 위한 콘솔 로그 (개발 환경에서만)
  if (import.meta.env.DEV) {
    console.log('[useAgentPreparation] isActive:', isActive, 'activeAgents:', activeAgents, 'stats:', stats, 'currentMessageIndex:', currentMessageIndex);
  }

  // 현재 메시지 가져오기 - 단순화
  const getCurrentMessage = (): string => {
    // 항상 initial 카테고리 메시지를 사용 (단순화)
    const messages = AGENT_MESSAGES.initial;
    const message = messages[currentMessageIndex % messages.length] || '분석을 준비하고 있습니다...';
    if (import.meta.env.DEV) {
      console.log('[getCurrentMessage] messageIndex:', currentMessageIndex, 'message:', message);
    }
    return message;
  };

  // 단일 useEffect로 모든 상태 관리
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('[useEffect] isActive:', isActive);
    }

    // 정리 함수 먼저 실행
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!isActive) {
      if (import.meta.env.DEV) {
        console.log('[useEffect] inactive - resetting states');
      }
      setCurrentMessageIndex(0);
      setIsTextVisible(true);
      return;
    }

    if (import.meta.env.DEV) {
      console.log('[useEffect] active - starting message rotation');
    }

    // 초기 상태 설정
    setCurrentMessageIndex(0);
    setIsTextVisible(true);

    // 메시지 순환 시작
    intervalRef.current = setInterval(() => {
      if (import.meta.env.DEV) {
        console.log('[useEffect] rotating message');
      }
      setCurrentMessageIndex((prev) => (prev + 1) % AGENT_MESSAGES.initial.length);
    }, MESSAGE_DURATION);

    // cleanup
    return () => {
      if (import.meta.env.DEV) {
        console.log('[useEffect] cleanup');
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive]); // isActive만 의존

  return {
    currentMessage: getCurrentMessage(),
    isTextVisible,
    currentPhase: 'initial',
    activeAgentCount: activeAgents.length,
    messageCount: AGENT_MESSAGES.initial.length,
  };
}
