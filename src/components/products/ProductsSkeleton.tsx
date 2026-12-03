import { Skeleton } from "@heroui/react";

export default function ProductsSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-5"
      role="status"
      aria-label="Loading products"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-3 w-56 rounded" />
        </div>
        <Skeleton className="h-9 w-40 rounded-lg" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="soft-inset rounded-2xl border border-slate-200/70 bg-white/80 p-4"
          >
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="mt-4 h-6 w-20 rounded" />
            <Skeleton className="mt-2 h-2.5 w-24 rounded" />
          </div>
        ))}
      </div>

      <Skeleton className="h-96 rounded-2xl" />
      <span className="sr-only">Loading products</span>
    </div>
  );
}