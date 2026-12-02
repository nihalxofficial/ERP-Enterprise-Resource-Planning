export default function OrdersSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-5"
      role="status"
      aria-label="Loading orders"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-5 w-32 rounded bg-slate-200" />
          <div className="h-3 w-56 rounded bg-slate-100" />
        </div>
        <div className="h-9 w-40 rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="h-10 w-10 rounded-lg bg-slate-200" />
            <div className="mt-4 h-6 w-20 rounded bg-slate-200" />
            <div className="mt-2 h-2.5 w-24 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="h-80 rounded-xl border border-slate-200 bg-white xl:col-span-2" />
        <div className="h-80 rounded-xl border border-slate-200 bg-white" />
      </div>

      <div className="h-96 rounded-xl border border-slate-200 bg-white" />
      <span className="sr-only">Loading orders</span>
    </div>
  );
}
