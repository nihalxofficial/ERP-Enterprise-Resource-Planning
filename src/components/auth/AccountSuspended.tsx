import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";
import SoftPage from "@/components/ui/SoftPage";

export default function AccountSuspended({
  name,
  email,
}: {
  name?: string | null;
  email?: string | null;
}) {
  return (
    <SoftPage>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="soft-panel-lg w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-[0_18px_36px_-18px_rgba(225,29,72,0.7)]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-rose-700">
            Account suspended
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            Account suspended
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {name ? `${name}, your` : "Your"} access to the dashboard has been
            suspended. Contact the administrator to restore access.
          </p>
          {email ? (
            <p className="mt-3 text-[11px] text-slate-400">
              Signed in as{" "}
              <span className="font-semibold text-slate-600">{email}</span>
            </p>
          ) : null}

          <div className="mx-auto mt-8 grid w-full max-w-sm grid-cols-1 gap-2.5 sm:grid-cols-2">
            <SignOutButton variant="solid" />
            <Link
              href="/auth/login"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Sign in with another account
            </Link>
          </div>
        </div>
      </div>
    </SoftPage>
  );
}

