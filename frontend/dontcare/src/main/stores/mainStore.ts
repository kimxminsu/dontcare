import { create } from 'zustand';
import type {
  MainStore,
  Agent,
  ChatHistoryGroup,
  User,
  ChatMessage,
} from '@/main/types/main.types';

const defaultAgents: Agent[] = [
  {
    id: 'news',
    name: 'News Secretary',
    description: 'Real-time market news, events, and sentiment analysis',
    icon: 'N',
    status: 'ready',
    sampleQuestion: 'What are the most important market news and events happening today?',
    keywords: [
      'news',
      'market',
      'event',
      'announcement',
      'sentiment',
      'latest',
      'today',
      'update',
      'headline',
    ],
    color: '#3b82f6',
  },
  {
    id: 'finance',
    name: 'Finance Secretary',
    description: 'Financial statements, valuations, and fundamental analysis',
    icon: 'F',
    status: 'ready',
    sampleQuestion: 'Analyze the financial health and valuation metrics of my portfolio holdings',
    keywords: [
      'financial',
      'earnings',
      'revenue',
      'profit',
      'valuation',
      'fundamental',
      'balance',
      'income',
      'cash flow',
      'portfolio',
    ],
    color: '#10b981',
  },
  {
    id: 'technical',
    name: 'Technical Secretary',
    description: 'Chart patterns, indicators, and technical trading signals',
    icon: 'T',
    status: 'ready',
    sampleQuestion: 'Show me the technical analysis and chart patterns for major indices',
    keywords: [
      'technical',
      'chart',
      'pattern',
      'indicator',
      'rsi',
      'macd',
      'moving average',
      'support',
      'resistance',
      'trend',
    ],
    color: '#f59e0b',
  },
  {
    id: 'backtest',
    name: 'Backtest Secretary',
    description: 'Strategy testing, optimization, and historical performance',
    icon: 'B',
    status: 'ready',
    sampleQuestion: 'Backtest a momentum strategy with 20-day moving average crossover',
    keywords: [
      'backtest',
      'strategy',
      'historical',
      'performance',
      'optimization',
      'test',
      'simulate',
    ],
    color: '#ef4444',
  },
];

const defaultChatHistory: ChatHistoryGroup[] = [
  {
    title: 'Today',
    items: [
      { id: '1', title: 'Portfolio Analysis Request', isActive: true },
      { id: '2', title: 'Market Trends Discussion', isActive: false },
      { id: '3', title: 'Investment Strategy', isActive: false },
    ],
  },
  {
    title: 'Yesterday',
    items: [
      { id: '4', title: 'Tech Stocks Research', isActive: false },
      { id: '5', title: 'Risk Assessment', isActive: false },
      { id: '6', title: 'Earnings Report Analysis', isActive: false },
    ],
  },
  {
    title: 'Previous 7 Days',
    items: [
      { id: '7', title: 'Crypto Market Overview', isActive: false },
      { id: '8', title: 'Bond Portfolio Review', isActive: false },
      { id: '9', title: 'ETF Recommendations', isActive: false },
      { id: '10', title: 'Tax Strategy Planning', isActive: false },
    ],
  },
];

const defaultUser: User = {
  id: '1',
  name: 'John Kim',
  email: 'john.kim@example.com',
  avatar: 'JK',
};

export const useMainStore = create<MainStore>((set) => ({
  user: defaultUser,
  agents: defaultAgents,
  chatHistory: defaultChatHistory,
  activeAgent: null,
  messages: [],
  isFirstMessage: true,
  isTyping: false,

  setUser: (user: User | null) => set({ user }),

  setActiveAgent: (agentId: string | null) => {
    set((state) => ({
      activeAgent: agentId,
      agents: state.agents.map((agent) => ({
        ...agent,
        status: agent.id === agentId ? 'processing' : 'ready',
      })),
    }));
  },

  addMessage: (message: ChatMessage) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setIsTyping: (isTyping: boolean) => set({ isTyping }),

  setIsFirstMessage: (isFirst: boolean) => set({ isFirstMessage: isFirst }),
}));
