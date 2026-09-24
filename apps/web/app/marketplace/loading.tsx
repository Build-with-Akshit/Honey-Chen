export default function MarketplaceLoading() {
  return (
    <div className="min-h-screen bg-[#FAF5EB] text-[#2C1810] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse" aria-busy="true" aria-label="Loading Marketplace...">
        {/* Header Skeleton */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-900/10 pb-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-amber-200/60" />
              <div className="h-4 w-44 rounded bg-amber-200/50" />
            </div>
            <div className="h-8 w-80 rounded-lg bg-amber-900/20" />
            <div className="h-4 w-96 rounded bg-amber-900/10" />
          </div>
          <div className="h-10 w-48 rounded-xl bg-amber-200/40" />
        </div>

        {/* Filter Bar Skeleton */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex gap-2">
            <div className="h-10 w-24 rounded-xl bg-amber-900/10" />
            <div className="h-10 w-32 rounded-xl bg-amber-900/10" />
            <div className="h-10 w-28 rounded-xl bg-amber-900/10" />
          </div>
          <div className="h-10 w-full sm:w-72 rounded-xl bg-amber-900/10" />
        </div>

        {/* Product Cards Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-amber-900/10 p-5 shadow-xs space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1.5">
                  <div className="h-5 w-36 rounded-md bg-amber-200/60" />
                  <div className="h-3.5 w-24 rounded bg-amber-900/10" />
                </div>
                <div className="h-6 w-20 rounded-full bg-emerald-100/70" />
              </div>

              <div className="h-20 rounded-xl bg-amber-50/70 p-3 flex flex-col justify-center space-y-2">
                <div className="h-3.5 w-full rounded bg-amber-200/40" />
                <div className="h-3.5 w-3/4 rounded bg-amber-200/30" />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-amber-900/5">
                <div className="h-4 w-20 rounded bg-amber-900/10" />
                <div className="h-4 w-20 rounded bg-amber-900/10 justify-self-end" />
              </div>

              <div className="h-11 w-full rounded-xl bg-amber-500/20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
