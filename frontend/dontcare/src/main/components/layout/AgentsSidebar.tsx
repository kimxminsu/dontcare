import { useCallback } from 'react';
import { useMainStore } from '@/main/stores/mainStore';
import { useComposerStore } from '@/main/stores/useComposerStore';

export function AgentsSidebar() {
  const { agents, activeAgent } = useMainStore();
  const setDraft = useComposerStore((s) => s.setDraft);
  const requestFocus = useComposerStore((s) => s.requestFocus);

  const insertAgentQuestion = useCallback(
    (agentId: string) => {
      const agent = agents.find((a) => a.id === agentId);
      if (agent) {
        // ✅ ComposerStore를 통한 올바른 텍스트 삽입
        setDraft(agent.sampleQuestion);
        requestFocus();
      }
    },
    [agents, setDraft, requestFocus],
  );

  return (
    <div className="w-60 flex-shrink-0 overflow-y-auto border-l border-border-color bg-bg-secondary p-4 max-[1200px]:hidden">
      <div className="mb-3 px-1">
        <h2 className="mb-2 bg-accent-gradient bg-clip-text text-base font-bold text-transparent">
          AI 비서 목록
        </h2>
        <p className="text-xs leading-relaxed text-text-muted">
          원하는 비서를 클릭하면 맞춤형 질문으로 시작할 수 있습니다.
        </p>
      </div>

      {agents.map((agent) => (
        <div
          key={agent.id}
          className={`relative mb-2 cursor-pointer rounded-xl border-2 border-border-color bg-bg-tertiary p-3 transition-all duration-300 ${
            activeAgent === agent.id
              ? 'animate-border-flow border-transparent bg-bg-chat before:absolute before:-inset-0.5 before:-z-10 before:animate-border-flow before:rounded-xl before:bg-gradient-to-r before:from-accent-primary before:via-accent-secondary before:to-accent-primary before:bg-[length:200%_auto]'
              : 'hover:-translate-x-1 hover:bg-bg-chat'
          }`}
          onClick={() => insertAgentQuestion(agent.id)}
        >
          <div
            className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary text-lg font-bold transition-all duration-300 ${
              activeAgent === agent.id ? 'animate-pulse bg-accent-gradient' : ''
            }`}
          >
            {agent.icon}
          </div>
          <div className="mb-1 text-xs font-semibold">{agent.name}</div>
          <div className="text-xs leading-relaxed text-text-muted">{agent.description}</div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                activeAgent === agent.id ? 'animate-blink bg-success' : 'bg-text-muted'
              }`}
            ></span>
            <span>{activeAgent === agent.id ? '처리 중...' : '준비 완료'}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
