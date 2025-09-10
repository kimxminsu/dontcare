import { ONBOARDING_ASSETS } from '@/onboarding/constants/ONBOARDING_ASSETS';

export function Background() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-aurora opacity-90 bg-[length:200%_200%] animate-aurora" />
      <div className="absolute inset-0 bg-grid bg-[length:120px_120px] opacity-30 animate-gridpan" />
      <div className="absolute inset-0 bg-black/50" />

      <img src={ONBOARDING_ASSETS.BG.ARCH}  alt="" className="absolute left-1/2 top-[15%] h-[320px] -translate-x-1/2 opacity-90 animate-float-slow" />
      <img src={ONBOARDING_ASSETS.BG.SHAPE} alt="" className="absolute left-[10%] top-[10%] h-10 opacity-80 animate-float-mid" />
      <img src={ONBOARDING_ASSETS.BG.DECO2} alt="Accent" className="absolute right-[8%] top-[18%] h-24 -rotate-[12deg] opacity-90 animate-float-fast" />
      <img src={ONBOARDING_ASSETS.BG.DECO3} alt="" className="absolute left-[8%] top-[38%] h-10 opacity-80 animate-float-mid" />
      <img src={ONBOARDING_ASSETS.BG.DECO4} alt="" className="absolute right-[18%] top-[42%] h-16 -rotate-6 opacity-80 animate-float-slow" />
      <img src={ONBOARDING_ASSETS.BG.DECO1} alt="" className="absolute left-[22%] top-[22%] h-20 -rotate-90 opacity-80 animate-float-slow" />
    </div>
  );
}
