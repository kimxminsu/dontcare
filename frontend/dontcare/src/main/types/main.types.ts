export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface MarketData {
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  time: string;
  impact: 'bullish' | 'bearish' | 'neutral';
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'ready' | 'processing';
  sampleQuestion: string;
  keywords: string[];
  color: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
  agentId?: string;
  isStreaming?: boolean;
}

export interface Session {
  id: string;
  displayName: string;
  state: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
  isActive?: boolean;
}

export interface ChatHistoryGroup {
  title: string;
  items: Array<{
    id: string;
    title: string;
    isActive: boolean;
  }>;
}

export interface MainStore {
  user: User | null;
  agents: Agent[];
  chatHistory: ChatHistoryGroup[];
  sessions: Session[];
  activeSession: Session | null;
  activeAgent: string | null;
  messages: ChatMessage[];
  isFirstMessage: boolean;
  isTyping: boolean;
  isLoading: boolean;
  streamingMessageId: string | null;
  setUser: (user: User | null) => void;
  setActiveAgent: (agentId: string | null) => void;
  addMessage: (message: ChatMessage) => void;
  updateStreamingMessage: (messageId: string, content: string) => void;
  setIsTyping: (isTyping: boolean) => void;
  setIsFirstMessage: (isFirst: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  setSessions: (sessions: Session[]) => void;
  setActiveSession: (session: Session | null) => void;
  addSession: (session: Session) => void;
  clearMessages: () => void;
  startNewChat: () => void;
  loadSessionMessages: (sessionId: string) => Promise<void>;
}
