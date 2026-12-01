export function WeatherSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading weather forecast">
      {/* Current Weather Skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="h-3.5 w-64 animate-pulse rounded bg-slate-200" />
            <div className="h-9 w-48 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-56 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 animate-pulse rounded-xl bg-slate-100" />
            <div className="space-y-2">
              <div className="h-12 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="p-5 sm:px-6 space-y-2.5">
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-100" />
              <div className="h-7 w-16 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>

      {/* 7-Day Forecast Skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white p-4" />
          ))}
        </div>
      </div>

      {/* Chart Skeleton */}
      <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-6" />
    </div>
  );
}
