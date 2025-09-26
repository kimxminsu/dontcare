import type { Agent } from '@/main/types/main.types';
import type { RealTimeAgent, AgentStatus } from '@/main/types/agents';

interface AgentCardProps {
  agent: Agent | RealTimeAgent;
  isActive?: boolean; // 호환성을 위해 유지
  onSelect: (agentId: string) => void;
}

// Agent가 RealTimeAgent인지 확인하는 타입 가드
function isRealTimeAgent(agent: Agent | RealTimeAgent): agent is RealTimeAgent {
  return 'category' in agent && 'tools' in agent;
}

// AgentStatus별 스타일링 설정
const getStatusStyles = (status: AgentStatus, isActive: boolean) => {
  const baseStyles = 'relative mb-2 cursor-pointer rounded-xl border-2 transition-all duration-300';

  switch (status) {
    case 'calling':
      return {
        container: `${baseStyles} border-orange-400 bg-orange-50 dark:bg-orange-900/20 animate-pulse`,
        icon: 'bg-orange-500 text-white animate-bounce',
        indicator: 'bg-orange-500 animate-ping',
        statusText: '호출 중...',
        statusColor: 'text-orange-600 dark:text-orange-400',
      };

    case 'processing':
      return {
        container: `${baseStyles} border-blue-400 bg-blue-50 dark:bg-blue-900/20`,
        icon: 'bg-blue-500 text-white animate-pulse',
        indicator: 'bg-blue-500 animate-pulse',
        statusText: '처리 중...',
        statusColor: 'text-blue-600 dark:text-blue-400',
      };

    case 'completed':
      return {
        container: `${baseStyles} border-green-400 bg-green-50 dark:bg-green-900/20 animate-pulse`,
        icon: 'bg-green-500 text-white',
        indicator: 'bg-green-500 animate-pulse',
        statusText: '완료됨',
        statusColor: 'text-green-600 dark:text-green-400',
      };

    case 'error':
      return {
        container: `${baseStyles} border-red-400 bg-red-50 dark:bg-red-900/20 animate-pulse`,
        icon: 'bg-red-500 text-white animate-bounce',
        indicator: 'bg-red-500 animate-ping',
        statusText: '오류 발생',
        statusColor: 'text-red-600 dark:text-red-400',
      };

    default: // 'idle'
      if (isActive) {
        return {
          container: `${baseStyles} border-transparent bg-bg-chat before:absolute before:-inset-0.5 before:-z-10 before:animate-border-flow before:rounded-xl before:bg-gradient-to-r before:from-accent-primary before:via-accent-secondary before:to-accent-primary before:bg-[length:200%_auto] animate-border-flow`,
          icon: 'bg-accent-gradient animate-pulse',
          indicator: 'bg-success animate-blink',
          statusText: '처리 중...',
          statusColor: 'text-success',
        };
      } else {
        return {
          container: `${baseStyles} border-border-color bg-bg-tertiary hover:-translate-x-1 hover:bg-bg-chat`,
          icon: 'bg-bg-secondary',
          indicator: 'bg-text-muted',
          statusText: '준비 완료',
          statusColor: 'text-text-muted',
        };
      }
  }
};

export function AgentCard({ agent, isActive = false, onSelect }: AgentCardProps) {
  // 상태 결정: RealTimeAgent면 status 사용, 아니면 isActive 기반
  const effectiveStatus = isRealTimeAgent(agent) ? agent.status : isActive ? 'processing' : 'idle';
  const effectiveActive = isRealTimeAgent(agent) ? agent.isActive : isActive;

  const styles = getStatusStyles(effectiveStatus, effectiveActive);

  // 아이콘 결정: RealTimeAgent면 icon 사용, Agent면 기존 방식
  const displayIcon = isRealTimeAgent(agent) ? agent.icon : agent.icon;

  return (
    <div key={agent.id} className={`${styles.container} p-3`} onClick={() => onSelect(agent.id)}>
      {/* 아이콘과 이름을 가로로 배치 */}
      <div className="mb-2 flex items-center gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold transition-all duration-300 ${styles.icon}`}
        >
          {displayIcon}
        </div>
        <div className="text-sm font-semibold">{agent.name}</div>
      </div>

      <div className="text-xs leading-relaxed text-text-muted">{agent.description}</div>

      <div className={`mt-2 flex items-center gap-1.5 text-xs ${styles.statusColor}`}>
        <span
          className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${styles.indicator}`}
        ></span>
        <span>{styles.statusText}</span>

        {/* 마지막 활동 시간 표시 (RealTimeAgent의 경우) */}
        {isRealTimeAgent(agent) && agent.lastActivity && (
          <span className="ml-auto text-xs text-gray-400">
            {agent.lastActivity.toLocaleTimeString('ko-KR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
      </div>
    </div>
  );
}
