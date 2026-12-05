import Link from "next/link";
import { ShieldX } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="shell-gradient flex min-h-screen items-center justify-center p-6">
      <div className="soft-card w-full max-w-md rounded-2xl border border-slate-200/70 bg-white/90 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldX className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Unauthorized
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your account does not have permission to open this page. Ask an admin
          to change your role if you need dashboard access.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}