import { useCallback, useState } from 'react';
import type {
  SSEMessage,
  RealTimeAgent,
  AgentStatusUpdate,
  ParsedSSEResult,
  AgentStatus,
} from '@/main/types/agents';
import { AGENT_CONFIG } from '@/main/types/agents';

export interface UseSSEParserOptions {
  onAgentStatusChange?: (updates: AgentStatusUpdate[]) => void;
  onFunctionCall?: (agentId: string, taskId: string, args: Record<string, unknown>) => void;
  onFunctionResponse?: (agentId: string, taskId: string, result: unknown) => void;
  onPartialText?: (content: string, author?: string) => void;
}

export interface SSEParserState {
  activeAgents: Set<string>;
  agentStatuses: Record<string, AgentStatus>;
  taskMappings: Record<string, string>; // taskId -> agentId
  isConnected: boolean;
  lastActivity: Date | null;
}

export function useSSEParser(options: UseSSEParserOptions = {}) {
  const [state, setState] = useState<SSEParserState>({
    activeAgents: new Set(),
    agentStatuses: {},
    taskMappings: {},
    isConnected: false,
    lastActivity: null,
  });

  // SSE 메시지 파싱 함수
  const parseSSEMessage = useCallback(
    (data: string): ParsedSSEResult | null => {
      // 빈 데이터나 잘못된 형식 사전 검증 (안전성 강화)
      if (!data || data.trim() === '') {
        return null;
      }

      // JSON 형식 기본 검증 (성능상 간단한 검사만)
      const trimmedData = data.trim();
      if (!trimmedData.startsWith('{') || !trimmedData.endsWith('}')) {
        return null;
      }

      try {
        const message: SSEMessage = JSON.parse(trimmedData);
        const updates: AgentStatusUpdate[] = [];
        const now = new Date();

        // functionCall 감지
        const functionCalls = message.content?.parts?.filter((part) => part.functionCall) || [];
        for (const part of functionCalls) {
          if (part.functionCall) {
            const agentId = part.functionCall.name;
            const taskId = part.functionCall.id;

            if (AGENT_CONFIG[agentId]) {
              updates.push({
                agentId,
                status: 'calling',
                isActive: true,
                lastActivity: now,
                currentTaskId: taskId,
              });

              // taskId -> agentId 매핑 저장
              setState((prev) => ({
                ...prev,
                taskMappings: { ...prev.taskMappings, [taskId]: agentId },
              }));

              // 콜백 실행
              options.onFunctionCall?.(agentId, taskId, part.functionCall.args);
            }
          }
        }

        // functionResponse 감지
        const functionResponses =
          message.content?.parts?.filter((part) => part.functionResponse) || [];
        for (const part of functionResponses) {
          if (part.functionResponse) {
            const agentId = part.functionResponse.name;
            const taskId = part.functionResponse.id;

            if (AGENT_CONFIG[agentId]) {
              const hasError = part.functionResponse.response?.error;
              const update: AgentStatusUpdate = {
                agentId,
                status: hasError ? 'error' : 'completed',
                isActive: false,
                lastActivity: now,
              };
              updates.push(update);

              // 콜백 실행
              options.onFunctionResponse?.(agentId, taskId, part.functionResponse.response);
            }
          }
        }

        // partial text 감지 (root_agent 활성화)
        const textParts = message.content?.parts?.filter((part) => part.text) || [];
        if (textParts.length > 0 && message.partial) {
          const author = message.author || 'root_agent';
          const content = textParts.map((part) => part.text).join('');

          // root_agent 활성화
          if (author === 'root_agent' || !author) {
            updates.push({
              agentId: 'root_agent',
              status: 'processing',
              isActive: true,
              lastActivity: now,
            });
          }

          // 콜백 실행
          options.onPartialText?.(content, author);

          return {
            type: 'partial_text',
            agentUpdates: updates,
            content,
          };
        }

        // 상태 업데이트
        if (updates.length > 0) {
          setState((prev) => {
            const newActiveAgents = new Set(prev.activeAgents);
            const newStatuses = { ...prev.agentStatuses };

            updates.forEach((update) => {
              if (update.isActive) {
                newActiveAgents.add(update.agentId);
              } else {
                newActiveAgents.delete(update.agentId);
              }
              newStatuses[update.agentId] = update.status;
            });

            return {
              ...prev,
              activeAgents: newActiveAgents,
              agentStatuses: newStatuses,
              lastActivity: now,
            };
          });

          // 상태 변경 콜백
          options.onAgentStatusChange?.(updates);
        }

        // 결과 반환
        if (functionCalls.length > 0) {
          const result: ParsedSSEResult = {
            type: 'function_call',
            agentUpdates: updates,
          };

          const functionName = functionCalls[0]?.functionCall?.name;
          const taskId = functionCalls[0]?.functionCall?.id;

          if (functionName) result.functionName = functionName;
          if (taskId) result.taskId = taskId;

          return result;
        }

        if (functionResponses.length > 0) {
          const result: ParsedSSEResult = {
            type: 'function_response',
            agentUpdates: updates,
          };

          const functionName = functionResponses[0]?.functionResponse?.name;
          const taskId = functionResponses[0]?.functionResponse?.id;

          if (functionName) result.functionName = functionName;
          if (taskId) result.taskId = taskId;

          return result;
        }

        return null;
      } catch {
        // 불완전한 JSON이거나 파싱 실패 - 안전하게 무시하고 진행
        // (부분 JSON의 경우 다음 청크에서 완성될 수 있음)
        return null;
      }
    },
    [options],
  );

  // 에이전트 상태 초기화
  const resetAgentStates = useCallback(() => {
    setState({
      activeAgents: new Set(),
      agentStatuses: {},
      taskMappings: {},
      isConnected: false,
      lastActivity: null,
    });
  }, []);

  // 특정 에이전트 상태 업데이트
  const updateAgentStatus = useCallback(
    (agentId: string, status: AgentStatus, isActive: boolean) => {
      const now = new Date();
      const update: AgentStatusUpdate = {
        agentId,
        status,
        isActive,
        lastActivity: now,
      };

      setState((prev) => {
        const newActiveAgents = new Set(prev.activeAgents);
        const newStatuses = { ...prev.agentStatuses };

        if (isActive) {
          newActiveAgents.add(agentId);
        } else {
          newActiveAgents.delete(agentId);
        }
        newStatuses[agentId] = status;

        return {
          ...prev,
          activeAgents: newActiveAgents,
          agentStatuses: newStatuses,
          lastActivity: now,
        };
      });

      options.onAgentStatusChange?.([update]);
    },
    [options],
  );

  // 현재 활성화된 에이전트 목록 가져오기
  const getActiveAgents = useCallback((): RealTimeAgent[] => {
    return Array.from(state.activeAgents)
      .map((agentId) => AGENT_CONFIG[agentId])
      .filter((agent): agent is NonNullable<typeof agent> => !!agent)
      .map((agent) => {
        const result: RealTimeAgent = {
          ...agent,
          status: state.agentStatuses[agent.id] || 'idle',
          isActive: state.activeAgents.has(agent.id),
        };
        if (state.lastActivity) {
          result.lastActivity = state.lastActivity;
        }
        return result;
      });
  }, [state]);

  // 모든 에이전트 목록 가져오기 (상태 포함)
  const getAllAgents = useCallback((): RealTimeAgent[] => {
    return Object.values(AGENT_CONFIG).map((agent) => {
      const result: RealTimeAgent = {
        ...agent,
        status: state.agentStatuses[agent.id] || 'idle',
        isActive: state.activeAgents.has(agent.id),
      };
      if (state.lastActivity) {
        result.lastActivity = state.lastActivity;
      }
      return result;
    });
  }, [state]);

  return {
    // 상태
    ...state,

    // 메서드
    parseSSEMessage,
    resetAgentStates,
    updateAgentStatus,
    getActiveAgents,
    getAllAgents,

    // 계산된 값
    hasActiveAgents: state.activeAgents.size > 0,
    activeAgentCount: state.activeAgents.size,
  };
}
