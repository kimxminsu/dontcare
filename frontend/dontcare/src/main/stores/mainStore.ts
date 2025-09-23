import { create } from 'zustand';
import type {
  MainStore,
  Agent,
  ChatHistoryGroup,
  User,
  ChatMessage,
  Session,
} from '@/main/types/main.types';
import { vertexAIService } from '@/main/services/vertexAiService';

const defaultAgents: Agent[] = [
  {
    id: 'news',
    name: '뉴스 비서',
    description: '실시간 뉴스 정보 수집 및 요약',
    icon: 'N',
    status: 'ready',
    sampleQuestion: '오늘의 주요 시장 뉴스와 핵심 이벤트를 요약해줘.',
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
    name: '재무 비서',
    description: '기업 재무제표 및 밸류에이션 분석',
    icon: 'F',
    status: 'ready',
    sampleQuestion: '[종목명]의 재무 건전성과 밸류에이션 지표를 분석해줘.',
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
    name: '기술 비서',
    description: '차트 패턴 및 기술적 지표 분석',
    icon: 'T',
    status: 'ready',
    sampleQuestion: '주요 지수의 기술적 지표(RSI, 이동평균선 등)와 차트 패턴을 분석해줘.',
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
    name: '백테스트 비서',
    description: '전략 테스트 및 성과 분석',
    icon: 'B',
    status: 'ready',
    sampleQuestion: '20일 이동평균선 교차를 활용한 모멘텀 전략을 백테스트하고 성과를 보여줘.',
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
  {
    id: 'report',
    name: '리포트 비서',
    description: '종합 분석 및 리포트 작성',
    icon: 'R',
    status: 'ready',
    sampleQuestion: '시장 동향, 재무 분석, 핵심 인사이트를 종합한 투자 리포트를 작성해줘.',
    keywords: [
      'backtest',
      'strategy',
      'historical',
      'performance',
      'optimization',
      'test',
      'simulate',
    ],
    color: '#512d9bff',
  },
];

const defaultChatHistory: ChatHistoryGroup[] = [
  {
    title: '오늘',
    items: [
      { id: '1', title: '티원', isActive: true },
      { id: '2', title: '파이팅', isActive: false },
      { id: '3', title: '민석 파이팅', isActive: false },
    ],
  },
  {
    title: '어제',
    items: [
      { id: '4', title: 'Tech Stocks Research', isActive: false },
      { id: '5', title: 'Risk Assessment', isActive: false },
      { id: '6', title: 'Earnings Report Analysis', isActive: false },
    ],
  },
  {
    title: '일주일 전',
    items: [
      { id: '7', title: 'Crypto Market Overview', isActive: false },
      { id: '8', title: 'Bond Portfolio Review', isActive: false },
      { id: '9', title: 'ETF Recommendations', isActive: false },
      { id: '10', title: 'Tax Strategy Planning', isActive: false },
    ],
  },
];

// default 없애고 localStorage에서 불러오도록 변경 필요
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
  sessions: [],
  activeSession: null,
  activeAgent: null,
  messages: [],
  isFirstMessage: true,
  isTyping: false,
  isLoading: false,
  streamingMessageId: null,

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

  updateStreamingMessage: (messageId: string, content: string) => {
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === messageId ? { ...msg, content: msg.content + content } : msg,
      ),
    }));
  },

  setIsTyping: (isTyping: boolean) => set({ isTyping }),

  setIsFirstMessage: (isFirst: boolean) => set({ isFirstMessage: isFirst }),

  setIsLoading: (isLoading: boolean) => set({ isLoading }),

  setSessions: (sessions: Session[]) => set({ sessions }),

  setActiveSession: (session: Session | null) => set({ activeSession: session }),

  addSession: (session: Session) => {
    set((state) => ({
      sessions: [session, ...state.sessions],
    }));
  },

  clearMessages: () => {
    set({
      messages: [],
      isFirstMessage: true,
      activeSession: null,
      streamingMessageId: null,
    });
  },

  startNewChat: () => {
    set({
      messages: [],
      isFirstMessage: true,
      activeSession: null,
      activeAgent: null,
      isTyping: false,
      streamingMessageId: null,
    });
  },

  loadSessionMessages: async (sessionId: string) => {
    try {
      set({ isLoading: true });

      const session = await vertexAIService.getSession(sessionId);
      const events = session.events || [];

      const messages: ChatMessage[] = [];

      // Convert events to messages
      for (const event of events) {
        const parts = event?.content?.parts || [];
        let textContent = '';

        // Extract text from parts
        for (const part of parts) {
          if (typeof part.text === 'string') {
            textContent += part.text;
          }
        }

        if (textContent) {
          const role = event?.content?.role;
          const message: ChatMessage = {
            id: `${Date.now()}-${Math.random()}`,
            content: textContent,
            type: role === 'user' ? 'user' : 'ai',
            timestamp: new Date(),
          };

          if (role !== 'user' && event?.author) {
            message.agentId = event.author;
          }

          messages.push(message);
        }
      }

      set({
        messages,
        activeSession: session,
        isFirstMessage: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load session messages:', error);
      set({ isLoading: false });
    }
  },
}));
