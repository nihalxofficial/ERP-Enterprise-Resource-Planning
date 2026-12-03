export default function CustomersSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-slate-200" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-slate-200/70 bg-white/80 soft-inset"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-2xl border border-slate-200/70 bg-white/80 soft-inset" />
    </div>
  );
}
