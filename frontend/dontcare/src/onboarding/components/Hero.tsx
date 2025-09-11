import { Link } from 'react-router-dom';
import { ONBOARDING_TEXT } from '@/onboarding/constants/ONBOARDING_TEXT';
// shadcn 버튼 (현재 구조: src/shared/components/ui/button.tsx)
import { Button } from '../../shared/components/ui/button';

export function Hero() {
  return (
    <section aria-label={ONBOARDING_TEXT.LABEL} className="relative z-10">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 text-center">
        <div className="overflow-hidden">
          <h1 className="gradient-text text-glow font-extrabold tracking-tight leading-[0.95] animate-fadeup text-[clamp(40px,9vw,132px)]">
            Don't Care 돈케어
            <span className="relative mx-auto block h-[2px] w-1/3 overflow-hidden">
              <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 bg-white/60 blur-sm animate-shine" />
            </span>
          </h1>
        </div>

        <p className="mt-5 text-base sm:text-xl text-white/80 animate-fadeup">
          당신을 위한 주식 투자 비서
        </p>

        <div className="mt-10">
          <Link to="/" aria-label="시작하기">
            <Button className="btn-cta-primary h-12 sm:h-14 px-8 sm:px-10 text-base sm:text-lg rounded-full">
              시작하기
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
