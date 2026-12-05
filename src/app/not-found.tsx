import Link from "next/link";
import { ArrowLeft, LayoutDashboard, SearchX, Sparkles } from "lucide-react";
import SoftPage from "@/components/ui/SoftPage";

export default function NotFound() {
  return (
    <SoftPage>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="soft-panel-lg w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_18px_36px_-18px_rgba(79,70,229,0.8)]">
            <SearchX className="h-7 w-7" />
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-600">
            <Sparkles className="h-3 w-3" />
            Error 404
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Page not found
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            The page you are looking for does not exist, may have moved, or the
            link is no longer active.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-5 py-3 text-xs font-semibold text-slate-700 shadow-[0_14px_30px_-24px_rgba(15,23,42,0.5)] hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back home
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-xs font-bold text-white shadow-[0_16px_34px_-18px_rgba(79,70,229,0.8)] hover:from-indigo-700 hover:to-violet-700"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Open dashboard
            </Link>
          </div>
        </div>
      </div>
    </SoftPage>
  );
}
