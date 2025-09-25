import { useMainStore } from '@/main/stores/mainStore';
import { useComposerStore } from '@/main/stores/useComposerStore';
import { AgentCard } from '@/main/components/layout/AgentCard';

export function AgentsSidebar() {
  const { agents, activeAgent } = useMainStore();
  const setDraft = useComposerStore((s) => s.setDraft);
  const requestFocus = useComposerStore((s) => s.requestFocus);

  const insertAgentQuestion = (agentId: string) => {
    const agent = agents.find((a) => a.id === agentId);
    if (agent) {
      // ✅ ComposerStore를 통한 올바른 텍스트 삽입
      setDraft(agent.sampleQuestion);
      requestFocus();
    }
  };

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
        <AgentCard
          key={agent.id}
          agent={agent}
          isActive={activeAgent === agent.id}
          onSelect={insertAgentQuestion}
        />
      ))}
    </div>
  );
}
