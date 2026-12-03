import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="shell-gradient flex min-h-screen items-center justify-center p-6">
      <div className="soft-card flex flex-col items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/90 px-8 py-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900">Loading</p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Preparing your workspace…
          </p>
        </div>
      </div>
    </div>
  );
}