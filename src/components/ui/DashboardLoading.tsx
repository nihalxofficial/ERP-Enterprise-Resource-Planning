export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded-full bg-slate-200/80" />
          <div className="h-6 w-56 rounded-lg bg-slate-200/90" />
          <div className="h-3 w-72 rounded-full bg-slate-200/60" />
        </div>
        <div className="h-9 w-32 rounded-xl bg-slate-200/80" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="soft-panel rounded-2xl p-4"
          >
            <div className="h-8 w-8 rounded-xl bg-slate-200/80" />
            <div className="mt-4 h-3 w-24 rounded-full bg-slate-200/70" />
            <div className="mt-2 h-6 w-32 rounded-lg bg-slate-200/90" />
          </div>
        ))}
      </div>

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="h-9 w-64 rounded-xl bg-slate-200/70" />
          <div className="flex gap-2">
            <div className="h-9 w-28 rounded-xl bg-slate-200/60" />
            <div className="h-9 w-32 rounded-xl bg-slate-200/60" />
            <div className="h-9 w-28 rounded-xl bg-slate-200/60" />
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-5 py-4">
              <div className="h-9 w-9 rounded-xl bg-slate-200/70" />
              <div className="h-3 flex-1 rounded-full bg-slate-200/70" />
              <div className="hidden h-3 w-32 rounded-full bg-slate-200/60 sm:block" />
              <div className="hidden h-3 w-24 rounded-full bg-slate-200/60 md:block" />
              <div className="h-7 w-16 rounded-lg bg-slate-200/60" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
          <div className="h-3 w-40 rounded-full bg-slate-200/60" />
          <div className="h-8 w-48 rounded-xl bg-slate-200/60" />
        </div>
      </div>
    </div>
  );
}
