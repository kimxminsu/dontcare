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
  activeAgent: string | null;
  messages: ChatMessage[];
  isFirstMessage: boolean;
  isTyping: boolean;
  setUser: (user: User | null) => void;
  setActiveAgent: (agentId: string | null) => void;
  addMessage: (message: ChatMessage) => void;
  setIsTyping: (isTyping: boolean) => void;
  setIsFirstMessage: (isFirst: boolean) => void;
}
