export default function DashboardSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-6 sm:space-y-7"
      role="status"
      aria-label="Loading dashboard data"
    >
      <div className="animate-pulse rounded-2xl border border-slate-200/70 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-48 rounded bg-slate-200" />
            <div className="h-3 w-64 rounded bg-slate-100" />
          </div>
          <div className="hidden h-9 w-24 rounded-xl bg-slate-100 sm:block" />
        </div>
      </div>

      <section className="space-y-3">
        <div className="h-3 w-32 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-slate-200/70 bg-white p-4"
            >
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="mt-4 h-6 w-16 rounded bg-slate-200" />
              <div className="mt-2 h-2.5 w-20 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="h-3 w-36 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-3xl bg-slate-200/70"
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/70 bg-white p-4"
            >
              <div className="h-9 w-9 rounded-xl bg-slate-200" />
              <div className="mt-3 h-5 w-14 rounded bg-slate-200" />
              <div className="mt-2 h-2 w-20 rounded bg-slate-100" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200/70 bg-white" />
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200/70 bg-white" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200/70 bg-white lg:col-span-2" />
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200/70 bg-white" />
      </div>

      <div className="h-72 animate-pulse rounded-3xl border border-slate-200/70 bg-white" />
      <span className="sr-only">Loading dashboard data</span>
    </div>
  );
}
