import { useState } from 'react';
import { useAgentMonitor } from '@/main/hooks/useAgentMonitor';
import { AgentCard } from '@/main/components/layout/AgentCard';

interface AgentMonitorProps {
  sseEndpoint?: string;
  autoConnect?: boolean;
  showConnectionStatus?: boolean;
  initialShowOnlyActive?: boolean;
  onAgentSelect?: (agentId: string) => void;
}

export function AgentMonitor({
  sseEndpoint,
  autoConnect = false,
  showConnectionStatus = true,
  initialShowOnlyActive = false,
  onAgentSelect,
}: AgentMonitorProps) {
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [showOnlyActive, setShowOnlyActive] = useState(initialShowOnlyActive);

  const monitor = useAgentMonitor({
    ...(sseEndpoint ? { sseEndpoint } : {}),
    autoConnect,
    onConnectionStateChange: (isConnected) => {
      console.log('SSE Connection state changed:', isConnected);
    },
  });

  // 표시할 에이전트 목록
  const displayAgents = showOnlyActive ? monitor.activeAgents : monitor.allAgents;

  // 연결 상태 인디케이터
  const ConnectionIndicator = () => (
    <div className="mb-3 px-1">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="bg-accent-gradient bg-clip-text text-sm font-bold text-transparent">
          실시간 에이전트 모니터
        </h3>
        <button
          onClick={() => setShowDebugInfo(!showDebugInfo)}
          className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          {showDebugInfo ? '간단히' : '상세정보'}
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs">
        {/* 연결 상태 */}
        <div className="flex items-center gap-1.5">
          <div
            className={`h-2 w-2 rounded-full transition-colors ${
              monitor.isConnected
                ? 'animate-pulse bg-green-500'
                : monitor.isConnecting
                  ? 'animate-bounce bg-yellow-500'
                  : 'bg-red-500'
            }`}
          ></div>
          <span className="text-text-muted">
            {monitor.isConnected ? '연결됨' : monitor.isConnecting ? '연결 중...' : '연결 끊김'}
          </span>
        </div>

        {/* 활성 에이전트 수 */}
        {monitor.hasActiveAgents && (
          <div className="flex items-center gap-1.5">
            <span className="text-blue-500">●</span>
            <span className="text-text-muted">{monitor.activeAgentCount}개 활성</span>
          </div>
        )}
      </div>

      {/* 상세 정보 */}
      {showDebugInfo && (
        <div className="mt-2 space-y-1 rounded bg-gray-50 p-2 text-xs dark:bg-gray-800">
          <div>재연결 시도: {monitor.reconnectAttempts}회</div>
          {monitor.lastMessageTime && (
            <div>마지막 메시지: {monitor.lastMessageTime.toLocaleTimeString('ko-KR')}</div>
          )}
          {monitor.connectionError && (
            <div className="text-red-600 dark:text-red-400">오류: {monitor.connectionError}</div>
          )}
        </div>
      )}

      {/* 수동 연결 컨트롤 */}
      {!autoConnect && sseEndpoint && (
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => monitor.connect(sseEndpoint)}
            disabled={monitor.isConnected || monitor.isConnecting}
            className="rounded bg-blue-500 px-2 py-1 text-xs text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            연결
          </button>
          <button
            onClick={() => monitor.disconnect()}
            disabled={!monitor.isConnected}
            className="rounded bg-gray-500 px-2 py-1 text-xs text-white hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            연결 해제
          </button>
        </div>
      )}
    </div>
  );

  // 에이전트 카드 렌더링
  const AgentList = () => (
    <div className="space-y-2">
      {displayAgents.length === 0 ? (
        <div className="p-4 text-center text-sm text-text-muted">
          {showOnlyActive ? '활성화된 에이전트가 없습니다' : '에이전트를 불러오는 중...'}
        </div>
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
      {/* 연결 상태 표시 */}
      {showConnectionStatus && <ConnectionIndicator />}

      {/* 활성 에이전트 하이라이트 */}
      <ActiveAgentHighlight />

      {/* 모드 전환 버튼 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setShowOnlyActive(!showOnlyActive)}
            className={`rounded px-2 py-1 transition-colors ${
              showOnlyActive
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {showOnlyActive ? '활성만' : '전체'}
          </button>
        </div>

        {/* 에이전트 수 표시 */}
        <span className="text-xs text-text-muted">{displayAgents.length}개 에이전트</span>
      </div>

      {/* 에이전트 목록 */}
      <AgentList />
    </div>
  );
}
