export function ServiceIntro() {
  return (
    <section className="relative z-10">
      <div className="mx-auto max-w-7xl px-6 pt-24 pb-12 min-h-lvh flex items-center">
        <div className="grid w-full items-center gap-12 lg:grid-cols-2">
          {/* Left: Big statement */}
          <div>
            <span className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">
              에이전트 소개
            </span>
            <h2 className="mt-4 text-glow gradient-text text-[clamp(28px,4.5vw,56px)] font-semibold leading-tight">
              시장의 노이즈를 정리하고 다음 한 수를 제안합니다.
            </h2>
            <p className="mt-4 text-white/80 text-base sm:text-lg max-w-xl">
              실시간 시그널, 리스크 알림, 포트폴리오 인사이트까지. 복잡한 흐름을 맥락으로 묶어
              당신의 결정을 빠르고 간결하게 만듭니다.
            </p>
          </div>

          {/* Right: Large feature cards */}
          <div className="grid gap-6 sm:grid-cols-2">
            <Card title="시그널 에이전트" desc="관심 종목의 추세·뉴스·거래대금을 종합하여 타이밍을 포착." />
            <Card title="리스크 가드" desc="급락·변동성 확대를 조기 감지하고 규칙 기반 알림 제공." />
            <Card title="포트폴리오 코치" desc="수익/손실 드라이버를 분석하고 리밸런싱 아이디어 제안." />
            <Card title="리서치 요약" desc="긴 리포트와 공시를 한 번에 핵심만 요약." />
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-7 backdrop-blur-md shadow-soft-2xl">
      <h3 className="text-white font-medium text-lg">{title}</h3>
      <p className="mt-2 text-sm sm:text-base text-white/75">{desc}</p>
    </div>
  );
}
