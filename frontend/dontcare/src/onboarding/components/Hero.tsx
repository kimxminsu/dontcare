import { Link } from 'react-router-dom';
import { ONBOARDING_TEXT } from '@/onboarding/constants/ONBOARDING_TEXT';
// shadcn 버튼 (현재 구조: src/shared/components/ui/button.tsx)
import { Button } from '../../shared/components/ui/button';

export function Hero() {
  return (
    <section aria-label={ONBOARDING_TEXT.LABEL} className="relative z-10">
      <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
        <div className="rounded-[var(--RADIUS-XL)] bg-white/10 backdrop-blur-xl ring-1 ring-[var(--RING)] shadow-soft-2xl gradient-border px-6 py-10 sm:px-10 sm:py-14">
          <div className="overflow-hidden">
            <p className="text-xs uppercase tracking-[.18em] text-white/80 animate-fadeup">
              {ONBOARDING_TEXT.KICKER}
            </p>
          </div>

          <div className="mt-2 overflow-hidden">
            <h1 className="gradient-text text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight animate-fadeup">
              {ONBOARDING_TEXT.TITLE}
              <span className="relative block h-[2px] w-1/3 overflow-hidden">
                <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 bg-white/60 blur-sm animate-shine" />
              </span>
            </h1>
          </div>

          <p className="mt-4 text-sm sm:text-base text-white/85 animate-fadeup">
            {ONBOARDING_TEXT.SUBTITLE}
          </p>

          <div className="mt-8 flex items-center gap-3">
            <Link to="/start" aria-label="시작하기">
              <Button className="h-11 px-5 text-base btn-cta-primary border-white/50">
                {ONBOARDING_TEXT.CTA_PRIMARY}
              </Button>
            </Link>
            <Link to="/docs/intro" aria-label="자세히 보기">
              <Button variant="secondary" className="h-11 px-5 text-base btn-cta text-white/90 border-white/25 hover:bg-white/10">
                {ONBOARDING_TEXT.CTA_SECONDARY}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
