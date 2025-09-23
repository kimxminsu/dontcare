import { useState, useCallback } from 'react';
import { useMainStore } from '@/main/stores/mainStore';
import type { ChatMessage } from '@/main/types/main.types';

export function ChatInterface() {
  const [inputValue, setInputValue] = useState('');
  const { agents, setActiveAgent, addMessage, setIsTyping, setIsFirstMessage, isTyping } =
    useMainStore();

  const determineAgent = useCallback(
    (message: string) => {
      const lowerMessage = message.toLowerCase();

      for (const agent of agents) {
        if (agent.keywords.some((keyword) => lowerMessage.includes(keyword))) {
          return agent.id;
        }
      }

      return 'finance'; // Default agent
    },
    [agents],
  );

  const generateAIResponse = useCallback((agentId: string) => {
    const responses = {
      news: `## Market News Summary

Based on today's market developments:

**Key Headlines:**
• S&P 500 up 0.3% following Fed comments
• Tech sector leads gains with NASDAQ climbing 1.2%
• Apple's AI chip announcement causes 3.5% surge
• Tesla Q4 deliveries exceed expectations

### Federal Reserve Update
The Fed's signal of potential rate pause in Q2 2025 is creating **bullish sentiment** across equity markets. This dovish pivot suggests:

1. **Strong economic data** supporting the pause decision
2. **Moderating inflation** trends
3. **Positive outlook** for rate-sensitive sectors

### Sector Performance
\`Technology (+1.8%)\` and \`Consumer Discretionary (+1.2%)\` are today's top performers, while \`Energy (-0.5%)\` faces pressure from declining oil prices.`,

      finance: `## Financial Analysis Report

### Market Valuation Metrics
Based on the latest quarterly reports:

**Revenue Growth:** 7.3% YoY average across S&P 500
**Profit Margins:** 11.2% (slight compression from 11.8%)
**Forward P/E:** 18.5x (above 10-year average of 16.2x)

### Portfolio Performance
Your current allocation breakdown:
• **Equities:** 65% (overweight tech at 35%)
• **Bonds:** 25% (duration risk moderate)
• **Alternatives:** 10% (REITs and commodities)

**YTD Return:** 14.2% vs benchmark 11.4%
**Sharpe Ratio:** 1.35
**Beta:** 1.15

### Recommendations
1. Consider **rebalancing** tech exposure from 35% to 30%
2. Increase international allocation for diversification
3. Add defensive positions given elevated valuations`,

      technical: `## Technical Analysis Overview

### S&P 500 Index Analysis
**Current Level:** 4,783.45
**Trend:** Bullish (above all major moving averages)

**Key Technical Indicators:**
• **RSI (14):** 58 - Neutral, room for upside
• **MACD:** Bullish crossover confirmed
• **50-day MA:** 4,695 (acting as support)
• **200-day MA:** 4,520 (strong support)

### Chart Patterns Identified
1. **Ascending Triangle** on daily timeframe
   - Breakout target: 4,950 (+3.2%)
   - Volume confirms pattern validity

2. **Bull Flag** forming on NASDAQ
   - Measured move: +5% potential

### Support & Resistance Levels
**Immediate Resistance:** 4,820
**Key Support:** 4,750
**Major Support:** 4,695 (50-day MA)

*Recommendation:* Bullish bias maintained above 4,750`,

      backtest: `## Backtest Results: Momentum Strategy

### Strategy Parameters
**System:** 20-day Moving Average Crossover
**Period:** 5 Years (2019-2024)
**Initial Capital:** $100,000

### Performance Metrics
\`\`\`
Annual Return:      18.7%
Volatility:         12.3%
Sharpe Ratio:       1.52
Max Drawdown:       -15.2%
Win Rate:           58%
Profit Factor:      1.8
\`\`\`

### Optimization Results
Enhanced parameters using **15/45-day MA crossover**:
• **Annual Return:** 22.4% (+3.7% improvement)
• **Max Drawdown:** -12.8% (reduced risk)
• **Win Rate:** 63% with volume filter

### Risk Management
**Optimal Position Sizing:** 2% risk per trade
**Max Concurrent Positions:** 5
**Stop Loss:** -8% from entry

*Note: Past performance does not guarantee future results*`,
    };

    return responses[agentId as keyof typeof responses] || responses.finance;
  }, []);

  const sendMessage = useCallback(async () => {
    if (!inputValue.trim()) return;

    // 첫 메시지에서 환영 화면 숨기기
    setIsFirstMessage(false);

    // 에이전트 결정 및 활성화
    const agentId = determineAgent(inputValue);
    setActiveAgent(agentId);

    // 사용자 메시지 추가
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      type: 'user',
      timestamp: new Date(),
    };
    addMessage(userMessage);

    // 입력창 초기화
    setInputValue('');

    // AI 응답 시뮬레이션
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const aiResponse = generateAIResponse(agentId);
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        type: 'ai',
        timestamp: new Date(),
        agentId,
      };
      addMessage(aiMessage);
      setActiveAgent(null);
    }, 2500);
  }, [
    inputValue,
    determineAgent,
    setIsFirstMessage,
    setActiveAgent,
    addMessage,
    setIsTyping,
    generateAIResponse,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
  };

  return (
    <>
      {/* 타이핑 표시기 */}
      {isTyping && (
        <div className="mx-0 w-full max-w-2xl px-4 md:px-6 lg:max-w-4xl lg:px-8 xl:max-w-5xl">
          <div className="flex gap-3 py-4">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent-gradient text-xs font-semibold md:h-8 md:w-8 md:text-sm">
              AI
            </div>
            <div className="flex gap-1 py-2">
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted"></div>
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted [animation-delay:0.2s]"></div>
              <div className="h-2 w-2 animate-typing rounded-full bg-text-muted [animation-delay:0.4s]"></div>
            </div>
          </div>
        </div>
      )}

      {/* 입력 영역 */}
      <div className="bg-bg-primary p-4 md:p-6">
        <div className="input-wrapper relative mx-auto max-w-2xl rounded-2xl border border-border-color bg-bg-secondary px-3 py-2.5 transition-all duration-200 focus-within:border-accent-primary md:rounded-3xl md:px-4 md:py-3 lg:max-w-4xl xl:max-w-5xl">
          <textarea
            id="messageInput"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="font-inherit max-h-48 min-h-6 w-full resize-none border-none bg-transparent py-1 pr-9 text-sm leading-relaxed text-text-primary outline-none placeholder:text-text-muted md:pr-10 md:text-base lg:text-lg"
            placeholder="Ask anything about markets, stocks, or investment strategies..."
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!inputValue.trim()}
            className="absolute bottom-1/2 right-2.5 flex h-7 w-7 translate-y-1/2 transform cursor-pointer items-center justify-center rounded-full border-none bg-accent-gradient text-white transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-accent-primary/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 md:right-3 md:h-8 md:w-8"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
