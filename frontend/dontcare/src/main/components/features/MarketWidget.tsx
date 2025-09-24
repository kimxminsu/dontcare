import { useMarketData } from '@/main/hooks/useMarketData';

export function MarketWidget() {
  const { data, loading, error, updatedAt, reload } = useMarketData(30000);

  return (
    <div className="mb-8 w-full max-w-2xl animate-fade-in-up rounded-xl border border-border-color bg-bg-secondary p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-text-secondary">MARKET OVERVIEW</span>
        <span className="text-xs text-text-muted">
          {loading ? 'Loading…' : error ? 'Error' : `Updated ${updatedAt}`}
        </span>
      </div>

      {error ? (
        <div className="rounded-lg border border-border-color bg-bg-chat p-4 text-sm text-error">
          데이터를 불러오는 중 오류가 발생했습니다: {error}
          <button className="ml-3 underline" onClick={reload}>다시 시도</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.map((item, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border-color bg-bg-chat p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/15"
            >
              <div className="mb-1 text-xs font-semibold text-text-muted">{item.symbol}</div>
              <div className="mb-1 text-lg font-bold">{item.price}</div>
              <div className={`text-xs font-medium ${item.isPositive ? 'text-success' : 'text-error'}`}>
                {item.change}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
