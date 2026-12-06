import { Suspense } from "react";
import { connection } from "next/server";
import { Store } from "lucide-react";
import Button from "@/components/ui/Button";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { requirePermission } from "@/lib/core/session";

const STORES = [
  { name: "Primary WooCommerce", domain: "shop.example.com", status: "Connected" },
  { name: "SteadFast Courier", domain: "steadfast.com.bd", status: "Connected" },
];

async function StoreSettingsContent() {
  await connection();
  await requirePermission("manageStore");
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Store management
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Interface preview only. Store credentials remain in environment variables.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {STORES.map((store) => (
          <div key={store.name} className="soft-panel rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-900">{store.name}</p>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-700">
                {store.status}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{store.domain}</p>
            <input
              value={store.domain}
              readOnly
              className="mt-3 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500"
            />
          </div>
        ))}
      </div>

      <div className="soft-panel rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-900">Add another store</p>
            <p className="text-[10px] text-slate-500">
              UI-only placeholder. Multi-store credentials are not wired.
            </p>
          </div>
          <Button variant="primary" disabled>
            Add store
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function StoreSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <StoreSettingsContent />
    </Suspense>
  );
}
