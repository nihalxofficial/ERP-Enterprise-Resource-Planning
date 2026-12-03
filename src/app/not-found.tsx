import Link from "next/link";
import { ArrowLeft, LayoutDashboard, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="shell-gradient flex min-h-screen items-center justify-center p-6">
      <div className="soft-card w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/90 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <SearchX className="h-7 w-7" />
        </div>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600">
          404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Open dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}