import { useMainStore } from '@/main/stores/mainStore';

export function AgentsSidebar() {
  const { agents, activeAgent } = useMainStore();

  const insertAgentQuestion = (agentId: string) => {
    const agent = agents.find((a) => a.id === agentId);
    if (agent) {
      const input = document.getElementById('messageInput') as HTMLTextAreaElement;
      if (input) {
        input.value = agent.sampleQuestion;
        input.focus();

        // 텍스트 영역 자동 크기 조정
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 200) + 'px';

        // 하이라이트 효과 추가
        const wrapper = input.closest('.input-wrapper');
        if (wrapper) {
          (wrapper as HTMLElement).style.borderColor = 'var(--accent-primary)';
          setTimeout(() => {
            (wrapper as HTMLElement).style.borderColor = '';
          }, 1000);
        }
      }
    }
  };

  return (
    <div className="w-70 flex-shrink-0 overflow-y-auto border-l border-border-color bg-bg-secondary p-6 max-[1200px]:fixed max-[1200px]:bottom-0 max-[1200px]:flex max-[1200px]:h-auto max-[1200px]:max-h-48 max-[1200px]:w-full max-[1200px]:flex-row max-[1200px]:gap-3 max-[1200px]:overflow-x-auto max-[1200px]:overflow-y-hidden max-[1200px]:border-l-0 max-[1200px]:border-t max-[1200px]:border-border-color max-[1200px]:p-3">
      <div className="mb-5 px-2 max-[1200px]:hidden">
        <h2 className="mb-2 bg-accent-gradient bg-clip-text text-lg font-bold text-transparent">
          AI Agents
        </h2>
        <p className="text-xs leading-relaxed text-text-muted">
          Click any agent to start with a specialized question
        </p>
      </div>

      {agents.map((agent) => (
        <div
          key={agent.id}
          className={`relative mb-3 cursor-pointer rounded-xl border-2 border-border-color bg-bg-tertiary p-4 transition-all duration-300 max-[1200px]:m-0 max-[1200px]:min-w-[140px] ${
            activeAgent === agent.id
              ? 'animate-border-flow border-transparent bg-bg-chat before:absolute before:-inset-0.5 before:-z-10 before:animate-border-flow before:rounded-xl before:bg-gradient-to-r before:from-accent-primary before:via-accent-secondary before:to-accent-primary before:bg-[length:200%_auto]'
              : 'hover:-translate-x-1 hover:bg-bg-chat'
          }`}
          onClick={() => insertAgentQuestion(agent.id)}
        >
          <div
            className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-bg-secondary text-xl font-bold transition-all duration-300 ${
              activeAgent === agent.id ? 'animate-pulse bg-accent-gradient' : ''
            }`}
          >
            {agent.icon}
          </div>
          <div className="mb-1.5 text-sm font-semibold">{agent.name}</div>
          <div className="text-xs leading-relaxed text-text-muted">{agent.description}</div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                activeAgent === agent.id ? 'animate-blink bg-success' : 'bg-text-muted'
              }`}
            ></span>
            <span>{activeAgent === agent.id ? 'Processing...' : 'Ready'}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
