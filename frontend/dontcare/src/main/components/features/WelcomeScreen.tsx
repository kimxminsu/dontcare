import { MarketWidget } from '@/main/components/features/MarketWidget';
import { NewsSection } from '@/main/components/features/NewsSection';

export function WelcomeScreen() {
  return (
    <div className="flex min-h-full animate-fade-in-up flex-col items-center justify-start overflow-y-auto py-10 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[20px] bg-accent-gradient text-4xl font-black shadow-lg shadow-accent-primary/20">
        DC
      </div>
      <h1 className="mb-3 bg-accent-gradient bg-clip-text text-2xl font-bold text-transparent md:text-4xl">
        Multi-Agent Investment Platform
      </h1>
      <p className="mb-10 max-w-lg text-sm leading-relaxed text-text-secondary md:text-base">
        Click on any agent to get started or type your question directly
      </p>

      {/* 시장 위젯 */}
      <MarketWidget />

      {/* 뉴스 헤드라인 섹션 */}
      <NewsSection />
    </div>
  );
}
