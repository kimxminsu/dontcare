const FEATURES: ReadonlyArray<{ title: string; desc: string }> = [
  { title: '뉴스 비서', desc: '질문 의도를 파악해 관련 뉴스를 실시간 수집·요약하고, 출처를 함께 제시합니다.' },
  { title: '재무 비서', desc: '기업의 재무제표·밸류에이션을 구조화해 핵심 지표를 비교·검증합니다.' },
  { title: '기술 비서', desc: '실시간 주가의 추세·변동성·거래대금 등 기술 시그널을 결합해 구간별 리스크/기회 구간을 분석합니다.' },
  { title: '백테스트 비서', desc: '전략 룰을 시뮬레이션해 수익률·MDD·샤프지수 등 성과를 검증하고 개선 포인트를 제안합니다.' },
];

export function ServiceIntro() {
  return (
    <section className="relative z-10">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center px-6 pb-12 pt-24 md:min-h-[100dvh]">
        <div className="grid w-full items-center gap-12 lg:grid-cols-2">
          {/* Left: Big statement */}
          <div>
            <span className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">
              에이전트 소개
            </span>
            <h2 className="text-glow gradient-text mt-4 text-[clamp(28px,4.5vw,44px)] font-semibold leading-tight">
              투자 질문의 의도를 파악하고, 전문 비서로 라우팅합니다.
            </h2>
            <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
              돈케어는 뉴스·재무·기술·백테스트 4개의 에이전트가 협업해 <span className="whitespace-nowrap"> 실시간 수집 → 분석/검증 → 요약/시뮬레이션</span>을
            한 번에 제공합니다. ‘감’이 아닌, 근거 있는 투자 결정을 돕습니다.
            </p>
          </div>

          {/* Right: Large feature cards */}
          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Card key={f.title} title={f.title} desc={f.desc} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-soft-2xl backdrop-blur-md sm:p-7">
      <h3 className="text-lg font-medium text-white">{title}</h3>
      <p className="mt-2 text-sm text-white/75 sm:text-base">{desc}</p>
    </div>
  );
}
