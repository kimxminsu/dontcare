import { useAgentMonitor } from '@/main/hooks/useAgentMonitor';
import { AgentCard } from '@/main/components/layout/AgentCard';

interface AgentMonitorProps {
  sseEndpoint?: string;
  autoConnect?: boolean;
  onAgentSelect?: (agentId: string) => void;
}

export function AgentMonitor({
  sseEndpoint,
  autoConnect = false,
  onAgentSelect,
}: AgentMonitorProps) {
  const monitor = useAgentMonitor({
    ...(sseEndpoint ? { sseEndpoint } : {}),
    autoConnect,
    onConnectionStateChange: (isConnected) => {
      console.log('SSE Connection state changed:', isConnected);
    },
  });

  // 표시할 에이전트 목록 (전체 에이전트만 표시)
  const displayAgents = monitor.allAgents;

  // 제목만 표시
  const TitleSection = () => (
    <div className="mb-8 px-1">
      <div className="flex items-center justify-between">
        <h3 className="bg-accent-gradient bg-clip-text text-lg font-bold text-transparent">
          실시간 에이전트 모니터
        </h3>
      </div>
    </div>
  );

  // 에이전트 카드 렌더링
  const AgentList = () => (
    <div className="space-y-2">
      {displayAgents.length === 0 ? (
        <div className="p-4 text-center text-sm text-text-muted">에이전트를 불러오는 중...</div>
      ) : (
        displayAgents.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onSelect={(agentId) => {
              onAgentSelect?.(agentId);

              // 에이전트 선택 시 샘플 질문 삽입 (기존 로직 호환)
              if ('sampleQuestion' in agent) {
                // 기존 Agent 타입의 경우 sampleQuestion 사용
                console.log('Agent selected with sample question:', agent.sampleQuestion);
              } else {
                // RealTimeAgent의 경우 기본 질문 생성
                console.log('RealTimeAgent selected:', agent.name);
              }
            }}
          />
        ))
      )}
    </div>
  );

  // 에이전트 활성화 애니메이션
  const ActiveAgentHighlight = () => {
    if (!monitor.hasActiveAgents) return null;

    return (
      <div className="mb-3 rounded-lg border border-blue-200 bg-blue-50 p-2 dark:border-blue-800 dark:bg-blue-900/20">
        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
          <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
          <span className="font-medium">
            {monitor.activeAgentCount}개의 에이전트가 작업 중입니다
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {monitor.activeAgents.map((agent) => (
            <span
              key={agent.id}
              className="rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-800 dark:bg-blue-800 dark:text-blue-200"
            >
              {agent.name}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* 제목 표시 */}
      <TitleSection />

      {/* 활성 에이전트 하이라이트 */}
      <ActiveAgentHighlight />

      {/* 에이전트 목록 */}
      <AgentList />
    </div>
  );
}
