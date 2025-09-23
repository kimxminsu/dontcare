import { MarketWidget } from '@/main/components/features/MarketWidget';
import { NewsSection } from '@/main/components/features/NewsSection';

export function WelcomeScreen() {
  return (
    <div className="flex min-h-full animate-fade-in-up flex-col items-center justify-start overflow-y-auto py-6 md:py-8 lg:py-10 text-center">
      <div className="mb-4 md:mb-6 flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-[20px] bg-accent-gradient text-2xl md:text-3xl lg:text-4xl font-black shadow-lg shadow-accent-primary/20">
        DC
      </div>
      <h1 className="mb-2 md:mb-3 bg-accent-gradient bg-clip-text text-xl font-bold text-transparent md:text-2xl lg:text-3xl xl:text-4xl">
        Multi-Agent Investment Platform
      </h1>

      {/* 시장 위젯 */}
      <MarketWidget />

      {/* 뉴스 헤드라인 섹션 */}
      <NewsSection />
    </div>
  );
}
