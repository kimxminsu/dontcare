import type { Agent } from '@/main/types/main.types';

interface AgentCardProps {
  agent: Agent;
  isActive: boolean;
  onSelect: (agentId: string) => void;
}

export function AgentCard({ agent, isActive, onSelect }: AgentCardProps) {

  return (
    <div
      key={agent.id}
      className={`relative mb-2 cursor-pointer rounded-xl border-2 border-border-color bg-bg-tertiary p-3 transition-all duration-300 ${
        isActive
          ? 'animate-border-flow border-transparent bg-bg-chat before:absolute before:-inset-0.5 before:-z-10 before:animate-border-flow before:rounded-xl before:bg-gradient-to-r before:from-accent-primary before:via-accent-secondary before:to-accent-primary before:bg-[length:200%_auto]'
          : 'hover:-translate-x-1 hover:bg-bg-chat'
      }`}
      onClick={() => onSelect(agent.id)}
    >
      <div
        className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary text-lg font-bold transition-all duration-300 ${
          isActive ? 'animate-pulse bg-accent-gradient' : ''
        }`}
      >
        {agent.icon}
      </div>
      <div className="mb-1 text-xs font-semibold">{agent.name}</div>
      <div className="text-xs leading-relaxed text-text-muted">{agent.description}</div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-text-muted">
        <span
          className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
            isActive ? 'animate-blink bg-success' : 'bg-text-muted'
          }`}
        ></span>
        <span>{isActive ? '처리 중...' : '준비 완료'}</span>
      </div>
    </div>
  );
}