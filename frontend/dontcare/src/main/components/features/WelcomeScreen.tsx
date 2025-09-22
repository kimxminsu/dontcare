import { MarketWidget } from './MarketWidget';
import { NewsSection } from './NewsSection';

export function WelcomeScreen() {
  return (
    <div className="flex flex-col items-center justify-start min-h-full text-center py-10 animate-fade-in-up overflow-y-auto">
      <div className="w-20 h-20 bg-accent-gradient rounded-[20px] flex items-center justify-center text-4xl font-black mb-6 shadow-lg shadow-accent-primary/20">
        DC
      </div>
      <h1 className="text-2xl md:text-4xl font-bold mb-3 bg-accent-gradient bg-clip-text text-transparent">
        Multi-Agent Investment Platform
      </h1>
      <p className="text-sm md:text-base text-text-secondary mb-10 max-w-lg leading-relaxed">
        Click on any agent to get started or type your question directly
      </p>

      {/* Market Widget */}
      <MarketWidget />

      {/* News Headlines Section */}
      <NewsSection />
    </div>
  );
}