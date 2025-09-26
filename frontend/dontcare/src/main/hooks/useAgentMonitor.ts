import { useEffect, useRef, useCallback, useState } from 'react';
import { useSSEParser } from '@/main/hooks/useSSEParser';
import { useMainStore } from '@/main/stores/mainStore';
import type { AgentStatusUpdate } from '@/main/types/agents';
import { AGENT_CONFIG } from '@/main/types/agents';

export interface UseAgentMonitorOptions {
  sseEndpoint?: string;
  autoConnect?: boolean;
  reconnectInterval?: number;
  onConnectionStateChange?: (isConnected: boolean) => void;
}

export interface AgentMonitorState {
  isConnected: boolean;
  connectionError: string | null;
  reconnectAttempts: number;
  lastMessageTime: Date | null;
}

export function useAgentMonitor(options: UseAgentMonitorOptions = {}) {
  const {
    sseEndpoint,
    autoConnect = false,
    reconnectInterval = 3000,
    onConnectionStateChange,
  } = options;

  const [state, setState] = useState<AgentMonitorState>({
    isConnected: false,
    connectionError: null,
    reconnectAttempts: 0,
    lastMessageTime: null,
  });

  // 🔧 FIX: Add force re-render trigger
  const [forceUpdateCounter, setForceUpdateCounter] = useState(0);
  const forceUpdate = useCallback(() => setForceUpdateCounter((c) => c + 1), []);

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isConnectingRef = useRef(false);

  // MainStore 메서드들
  const { setActiveAgent, addMessage, updateStreamingMessage } = useMainStore();

  // SSE Parser 설정
  const sseParser = useSSEParser({
    onAgentStatusChange: useCallback(
      (updates: AgentStatusUpdate[]) => {
        // 에이전트 상태 변경 시 mainStore 업데이트
        updates.forEach((update) => {
          if (update.isActive && update.status === 'calling') {
            // 에이전트가 호출되기 시작할 때
            setActiveAgent(update.agentId);
          } else if (
            !update.isActive &&
            (update.status === 'completed' || update.status === 'error')
          ) {
            // 에이전트 작업이 완료되었을 때
            // root_agent가 활성화되면 activeAgent는 그대로 유지
            if (update.agentId !== 'root_agent') {
              // updates를 통해 여전히 활성화된 에이전트가 있는지 확인
              const stillHasActive = updates.some(
                (u) => u.isActive && u.agentId !== update.agentId,
              );
              if (!stillHasActive) {
                setActiveAgent(null);
              }
            }
          }
        });

        // 🔧 FIX: Force component re-render when agent statuses change
        forceUpdate();
      },
      [setActiveAgent, forceUpdate],
    ),

    onFunctionCall: useCallback(
      (agentId: string, taskId: string, args: Record<string, unknown>) => {
        console.log(`🔄 Agent ${agentId} called with task ${taskId}:`, args);
      },
      [],
    ),

    onFunctionResponse: useCallback((agentId: string, taskId: string, result: unknown) => {
      console.log(`✅ Agent ${agentId} completed task ${taskId}:`, result);
    }, []),

    onPartialText: useCallback(
      (content: string, author?: string) => {
        // 스트리밍 메시지 업데이트
        const messageId = useMainStore.getState().streamingMessageId;
        if (messageId) {
          updateStreamingMessage(messageId, content);
        } else if (author === 'root_agent') {
          // 새로운 스트리밍 메시지 시작
          const newMessageId = `streaming-${Date.now()}`;
          const message = {
            id: newMessageId,
            content,
            type: 'ai' as const,
            timestamp: new Date(),
            agentId: author,
            isStreaming: true,
          };
          addMessage(message);
          useMainStore.setState({ streamingMessageId: newMessageId });
        }
      },
      [updateStreamingMessage, addMessage],
    ),
  });

  // SSE 연결 설정
  const connect = useCallback(
    (endpoint: string) => {
      if (isConnectingRef.current || eventSourceRef.current?.readyState === EventSource.OPEN) {
        return;
      }

      isConnectingRef.current = true;
      console.log('🔌 Connecting to SSE:', endpoint);

      try {
        const eventSource = new EventSource(endpoint);
        eventSourceRef.current = eventSource;

        eventSource.onopen = () => {
          console.log('✅ SSE Connected');
          setState((prev) => ({
            ...prev,
            isConnected: true,
            connectionError: null,
            reconnectAttempts: 0,
          }));
          onConnectionStateChange?.(true);
          isConnectingRef.current = false;
        };

        eventSource.onmessage = (event) => {
          const now = new Date();
          setState((prev) => ({ ...prev, lastMessageTime: now }));

          // SSE 메시지 파싱
          if (event.data.startsWith('data: ')) {
            const data = event.data.substring(6); // 'data: ' 제거
            const result = sseParser.parseSSEMessage(data);

            if (result) {
              console.log('📨 SSE Message parsed:', result.type, result.agentUpdates);
            }
          }
        };

        eventSource.onerror = () => {
          console.error('❌ SSE Connection error');
          setState((prev) => ({
            ...prev,
            isConnected: false,
            connectionError: 'Connection error',
            reconnectAttempts: prev.reconnectAttempts + 1,
          }));
          onConnectionStateChange?.(false);
          isConnectingRef.current = false;

          // 자동 재연결
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          reconnectTimeoutRef.current = setTimeout(() => {
            connect(endpoint);
          }, reconnectInterval);
        };
      } catch (error) {
        console.error('Failed to create EventSource:', error);
        setState((prev) => ({
          ...prev,
          isConnected: false,
          connectionError: error instanceof Error ? error.message : 'Unknown error',
        }));
        isConnectingRef.current = false;
      }
    },
    [sseParser, reconnectInterval, onConnectionStateChange],
  );

  // SSE 연결 해제
  const disconnect = useCallback(() => {
    console.log('🔌 Disconnecting SSE');

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setState((prev) => ({
      ...prev,
      isConnected: false,
      connectionError: null,
    }));
    onConnectionStateChange?.(false);

    // SSE Parser 상태 초기화
    sseParser.resetAgentStates();
  }, [sseParser, onConnectionStateChange]);

  // 수동 연결
  const connectTo = useCallback(
    (endpoint: string) => {
      disconnect();
      connect(endpoint);
    },
    [connect, disconnect],
  );

  // 자동 연결
  useEffect(() => {
    if (autoConnect && sseEndpoint) {
      connect(sseEndpoint);
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, sseEndpoint, connect, disconnect]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  // 🔧 FIX: Re-calculate agents when forceUpdateCounter changes
  const activeAgents = sseParser.getActiveAgents();
  const allAgents = sseParser.getAllAgents();

  // 에이전트 활성화 상태를 기존 Agent 타입과 호환되게 변환
  const getCompatibleAgents = useCallback(() => {
    return Object.values(AGENT_CONFIG).map((agent) => ({
      id: agent.id,
      name: agent.name,
      description: agent.description,
      icon: agent.icon,
      status:
        sseParser.agentStatuses[agent.id] === 'calling' ||
        sseParser.agentStatuses[agent.id] === 'processing'
          ? 'processing'
          : 'ready',
      sampleQuestion: `${agent.name}에게 질문해보세요`,
      keywords: agent.tools,
      color: agent.category === 'root' ? '#8B5CF6' : '#3B82F6',
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sseParser.agentStatuses, forceUpdateCounter]);

  return {
    // 연결 상태
    ...state,

    // 🔧 FIX: These will now update when forceUpdateCounter changes
    activeAgents,
    allAgents,
    hasActiveAgents: sseParser.hasActiveAgents,
    activeAgentCount: sseParser.activeAgentCount,

    // 연결 관리
    connect: connectTo,
    disconnect,
    isConnecting: isConnectingRef.current,

    // 호환성 메서드
    getCompatibleAgents,

    // Parser 메서드 노출
    parseSSEMessage: sseParser.parseSSEMessage,
    updateAgentStatus: sseParser.updateAgentStatus,
  };
}
