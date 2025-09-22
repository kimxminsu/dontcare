import { useMainStore } from '../../stores/mainStore';

export function AgentsSidebar() {
  const { agents, activeAgent } = useMainStore();

  const insertAgentQuestion = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    if (agent) {
      const input = document.getElementById('messageInput') as HTMLTextAreaElement;
      if (input) {
        input.value = agent.sampleQuestion;
        input.focus();

        // Auto-resize textarea
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 200) + 'px';

        // Add highlight effect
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
    <div className="w-80 bg-bg-secondary border-l border-border-color p-6 overflow-y-auto flex-shrink-0 max-xl:fixed max-xl:bottom-0 max-xl:w-full max-xl:h-auto max-xl:max-h-48 max-xl:border-l-0 max-xl:border-t max-xl:border-border-color max-xl:flex max-xl:flex-row max-xl:p-3 max-xl:overflow-x-auto max-xl:overflow-y-hidden max-xl:gap-3">
      <div className="mb-5 px-2 max-xl:hidden">
        <h2 className="text-lg font-bold mb-2 bg-accent-gradient bg-clip-text text-transparent">
          AI Agents
        </h2>
        <p className="text-xs text-text-muted leading-relaxed">
          Click any agent to start with a specialized question
        </p>
      </div>

      {agents.map((agent) => (
        <div
          key={agent.id}
          className={`bg-bg-tertiary border-2 border-border-color rounded-xl p-4 mb-3 cursor-pointer transition-all duration-300 relative max-xl:min-w-[140px] max-xl:m-0 ${
            activeAgent === agent.id
              ? 'bg-bg-chat border-transparent animate-border-flow before:absolute before:-inset-0.5 before:bg-gradient-to-r before:from-accent-primary before:via-accent-secondary before:to-accent-primary before:rounded-xl before:-z-10 before:animate-border-flow before:bg-[length:200%_auto]'
              : 'hover:bg-bg-chat hover:-translate-x-1'
          }`}
          onClick={() => insertAgentQuestion(agent.id)}
        >
          <div className={`w-10 h-10 bg-bg-secondary rounded-lg flex items-center justify-center mb-3 text-xl font-bold transition-all duration-300 ${
            activeAgent === agent.id ? 'bg-accent-gradient animate-pulse' : ''
          }`}>
            {agent.icon}
          </div>
          <div className="text-sm font-semibold mb-1.5">{agent.name}</div>
          <div className="text-xs text-text-muted leading-relaxed">{agent.description}</div>
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-text-muted">
            <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              activeAgent === agent.id ? 'bg-success animate-blink' : 'bg-text-muted'
            }`}></span>
            <span>{activeAgent === agent.id ? 'Processing...' : 'Ready'}</span>
          </div>
        </div>
      ))}
    </div>
  );
}