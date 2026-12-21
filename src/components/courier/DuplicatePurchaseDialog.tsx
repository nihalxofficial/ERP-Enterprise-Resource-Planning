"use client";

import { PhoneCall } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import type { DuplicatePurchaseCheck } from "@/types";

export default function DuplicatePurchaseDialog({
  check,
  busy = false,
  onConfirm,
  onCancel,
}: {
  check: DuplicatePurchaseCheck | null;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const description = check
    ? `${check.customerName || "This customer"} has ordered the same product more than once in the last 3 days. Check the repeat orders before sending this parcel to the courier.`
    : "";

  return (
    <ConfirmDialog
      open={Boolean(check)}
      title="Possible repeat purchase"
      description={description}
      confirmLabel="Confirm booking"
      cancelLabel="Cancel"
      status="warning"
      busy={busy}
      onClose={onCancel}
      onConfirm={onConfirm}
    >
      {check ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px]">
            <span className="font-semibold text-amber-900">
              Order #{check.orderNumber} · {check.customerName || "Customer"}
            </span>
            {check.phone ? (
              <a
                href={`tel:${check.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-2.5 py-1 font-semibold text-indigo-700 transition-colors hover:border-indigo-300 hover:text-indigo-800"
                aria-label={`Call customer at ${check.phone}`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {check.phone}
              </a>
            ) : (
              <span className="text-slate-500">No phone number on order</span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Repeated products · last 3 days
            </p>
            <ul className="mt-2 space-y-1.5">
              {check.products.map((product) => (
                <li
                  key={product.name}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span
                    className="min-w-0 flex-1 truncate font-medium text-slate-700"
                    title={product.name}
                  >
                    {product.name}
                  </span>
                  <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    {product.count} orders
                  </span>
                </li>
              ))}
            </ul>
            {check.recentOrders.length > 0 ? (
              <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                Previous matching orders:{" "}
                {check.recentOrders
                  .map((order) => `#${order.number}`)
                  .join(", ")}
              </p>
            ) : null}
          </div>

          <p className="text-[11px] leading-5 text-slate-500">
            Confirm to book this parcel anyway. Cancel to skip it and keep the
            order unbooked.
          </p>
        </div>
      ) : null}
    </ConfirmDialog>
  );
}
