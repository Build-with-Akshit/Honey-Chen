/**
 * Instant loading skeleton for beekeeper routes.
 * Next.js App Router renders this IMMEDIATELY on navigation,
 * giving the user instant visual feedback instead of a frozen screen.
 */
export default function BeekeeperLoading() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Loading...">
      {/* Greeting header skeleton */}
      <div className="flex items-center justify-between">
        <div>
          <div className="h-7 w-56 rounded-lg bg-amber-100/70" />
          <div className="h-3.5 w-40 rounded-md bg-gray-100 mt-2" />
        </div>
        <div className="h-9 w-24 rounded-full bg-gray-100" />
      </div>

      {/* Main content card skeleton */}
      <div className="bg-white rounded-3xl border border-gray-200/70 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-lg bg-amber-100/60" />
          <div className="h-5 w-44 rounded-lg bg-gray-100" />
          <div className="h-5 w-20 rounded-full bg-amber-50" />
          <div className="h-5 w-16 rounded-full bg-emerald-50" />
        </div>
        <div className="h-3 w-64 rounded bg-gray-50" />

        {/* Card grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-200/60 p-4 space-y-3"
            >
              <div className="flex justify-between">
                <div className="h-5 w-16 rounded-md bg-amber-50" />
                <div className="h-5 w-5 rounded-full bg-gray-100" />
              </div>
              <div className="h-4 w-28 rounded bg-gray-100" />
              <div className="flex gap-2">
                <div className="h-3 w-16 rounded bg-gray-50" />
                <div className="h-3 w-20 rounded bg-gray-50" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Secondary section skeleton */}
      <div className="bg-white rounded-3xl border border-gray-200/70 p-6 shadow-xs space-y-3">
        <div className="h-5 w-48 rounded-lg bg-gray-100" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 w-full rounded-xl bg-gray-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
