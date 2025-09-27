import { useAgentWorkflowStore } from '@/main/stores/agentWorkflowStore';
import { AgentCard } from '@/main/components/layout/AgentCard';

interface AgentMonitorProps {
  onAgentSelect?: (agentId: string) => void;
  compact?: boolean; // 컴팩트 모드 지원
  showTools?: boolean; // 도구 정보 표시 여부
  trackingEnabled?: boolean; // 추적 활성화/비활성화
}

export function AgentMonitor({
  onAgentSelect,
  compact = false,
  showTools = false,
  trackingEnabled = true,
}: AgentMonitorProps) {
  // 전역 store에서 미리 계산된 상태들만 읽기 (무한 루프 방지)
  const displayAgents = useAgentWorkflowStore((state) => state.displayAgents);
  const activeAgents = useAgentWorkflowStore((state) => state.activeAgents);
  const stats = useAgentWorkflowStore((state) => state.stats);
  const activityHistory = useAgentWorkflowStore((state) => state.activityHistory);
  const agentsArray = useAgentWorkflowStore((state) => state.agentsArray);
  const resetAllAgents = useAgentWorkflowStore((state) => state.resetAllAgents);

  // trackingEnabled가 false일 때만 리셋 (useEffect 없이)
  if (!trackingEnabled && stats.hasActiveAgents) {
    resetAllAgents();
  }

  // 제목 및 상태 표시
  const TitleSection = () => (
    <div className="mb-6 px-1">
      <div className="flex items-center justify-between">
        <h3 className="bg-accent-gradient bg-clip-text text-lg font-bold text-transparent">
          실시간 에이전트 워크플로우
        </h3>
        {!trackingEnabled && (
          <span className="rounded bg-bg-secondary px-2 py-1 text-xs text-text-muted">
            추적 비활성
          </span>
        )}
      </div>
      {stats.lastActivity && (
        <div className="mt-1 text-xs text-text-muted">
          마지막 활동: {stats.lastActivity.toLocaleTimeString('ko-KR')}
        </div>
      )}
    </div>
  );

  // 에이전트 카드 렌더링
  const AgentList = () => (
    <div className={compact ? 'space-y-1' : 'space-y-2'}>
      {displayAgents.length === 0 ? (
        <div className="p-4 text-center text-sm text-text-muted">에이전트를 불러오는 중...</div>
      ) : (
        displayAgents.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onSelect={onAgentSelect ? (agentId) => onAgentSelect(agentId) : undefined}
            compact={compact}
            showTools={showTools}
          />
        ))
      )}
    </div>
  );

  // 활성 에이전트 요약 정보
  const ActiveAgentSummary = () => {
    if (!stats.hasActiveAgents) return null;

    const rootAgent = activeAgents.find((a) => a.category === 'root');
    const subAgents = activeAgents.filter((a) => a.category === 'sub');

    return (
      <div className="mb-4 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-3 dark:border-blue-800 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
          <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
          <span className="font-medium">{stats.activeCount}개의 에이전트가 작업 중</span>
        </div>

        {/* A2A 워크플로우 진행 상황 */}
        <div className="mt-2 space-y-1">
          {rootAgent && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-blue-600 dark:text-blue-400">👔 비서실장:</span>
              <span className="text-text-primary">{rootAgent.name}</span>
              <span
                className={`rounded px-1 py-0.5 text-xs ${
                  rootAgent.status === 'processing'
                    ? 'bg-blue-100 text-blue-800'
                    : rootAgent.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                }`}
              >
                {rootAgent.status === 'processing'
                  ? '분석 중'
                  : rootAgent.status === 'completed'
                    ? '종합 완료'
                    : '대기'}
              </span>
            </div>
          )}

          {subAgents.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-blue-600 dark:text-blue-400">🔧 선택된 전문가:</span>
              <div className="flex flex-wrap gap-1">
                {subAgents.map((agent) => (
                  <span
                    key={agent.id}
                    className={`rounded px-1.5 py-0.5 text-xs ${
                      agent.status === 'processing'
                        ? 'bg-orange-100 text-orange-800'
                        : agent.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : agent.status === 'calling'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {agent.icon} {agent.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // 최근 활동 히스토리 (개발/디버깅용)
  const ActivityHistory = () => {
    if (!showTools || activityHistory.length === 0) return null;

    return (
      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50/50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
        <div className="mb-2 text-xs font-medium text-text-muted">최근 활동</div>
        <div className="max-h-32 space-y-1 overflow-y-auto">
          {activityHistory.slice(0, 5).map((event, index) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              <span className="text-text-muted">
                {event.timestamp.toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
              <span className="text-text-primary">
                {agentsArray.find((a) => a.id === event.agentId)?.name || event.agentId}
              </span>
              <span
                className={`rounded px-1 py-0.5 text-xs ${
                  event.status === 'processing'
                    ? 'bg-blue-100 text-blue-800'
                    : event.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : event.status === 'error'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                }`}
              >
                {event.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* 제목 및 상태 */}
      <TitleSection />

      {/* 활성 에이전트 요약 - A2A 워크플로우 */}
      <ActiveAgentSummary />

      {/* 에이전트 목록 */}
      <AgentList />

      {/* 활동 히스토리 (개발용) */}
      <ActivityHistory />
    </div>
  );
}
