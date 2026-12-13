import Image from "next/image";
import { Loader2 } from "lucide-react";
import erpLogo from "@/assets/erp-logo.png";
import { getAppSettings } from "@/lib/settings/app-settings";

export default async function Loading() {
  const { appName } = await getAppSettings();
  return (
    <div
      role="status"
      aria-live="polite"
      className="shell-gradient flex min-h-screen items-center justify-center p-6"
    >
      <div className="soft-lg w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 bg-white/70 p-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl">
              <Image
                src={erpLogo}
                alt={appName}
                width={48}
                height={48}
                className="h-12 w-12 rounded-2xl object-contain"
                priority
              />
              <span className="loading-fade absolute -inset-1 rounded-[18px] border border-indigo-300/60" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-slate-900">
                {appName}
              </p>
              <p className="text-[11px] text-slate-500">
                Preparing your workspace…
              </p>
            </div>
            <Loader2 className="ml-auto h-5 w-5 animate-spin text-indigo-500" />
          </div>

          <div className="soft-inset mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="loading-sweep h-full w-1/3 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="soft-inset rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3"
              >
                <div className="loading-fade h-8 w-8 rounded-lg bg-indigo-100" />
                <div className="loading-fade mt-3 h-4 w-16 rounded bg-slate-200" />
                <div className="loading-fade mt-2 h-2 w-20 rounded bg-slate-100" />
              </div>
            ))}
          </div>

          <div className="soft-inset mt-4 space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div className="loading-fade h-7 w-7 rounded-lg bg-slate-200" />
                <div className="loading-fade h-2.5 flex-1 rounded bg-slate-200" />
                <div className="loading-fade h-2.5 w-16 rounded bg-slate-100" />
                <div className="loading-fade h-2.5 w-10 rounded bg-slate-100" />
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            WooCommerce · SteadFast · Secure workspace
          </p>
        </div>
      </div>
    </div>
  );
}