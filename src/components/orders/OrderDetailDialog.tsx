"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Modal from "./Modal";
import type { OrderDetail } from "@/types";

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function statusClass(status: string): string {
  if (status === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (status === "processing") {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  if (status === "pending" || status === "on-hold") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (["cancelled", "refunded", "failed"].includes(status)) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

interface OrderDetailDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function OrderDetailDialog({
  open,
  order,
  loading,
  onClose,
  onUpdated,
}: OrderDetailDialogProps) {
  const [note, setNote] = useState("");
  const [customerNote, setCustomerNote] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addNote = async (event: FormEvent) => {
    event.preventDefault();

    if (!order || !note.trim()) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/orders/${order.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim(), customerNote }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Note could not be added.");
      }

      setNote("");
      setCustomerNote(false);
      onUpdated();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Note could not be added.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={order ? `Order #${order.number}` : "Order details"}
      description={order ? order.dateLabel : "Reading order from WooCommerce."}
      onClose={onClose}
    >
      {loading || !order ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading order…
        </p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Status
              </p>
              <span
                className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass(order.status)}`}
              >
                {order.status.replace(/-/g, " ")}
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Total
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {formatMoney(order.total, order.currencySymbol)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Shipping
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {formatMoney(order.shippingTotal, order.currencySymbol)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Discount
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {formatMoney(order.discountTotal, order.currencySymbol)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Customer
              </h3>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {order.customerName}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{order.email || "—"}</p>
              <p className="text-xs text-slate-500">{order.phone || "—"}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {order.address}
              </p>
            </div>
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Payment
              </h3>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {order.paymentMethod}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Subtotal {formatMoney(order.subtotal, order.currencySymbol)}
              </p>
              {order.customerNote && (
                <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-600">
                  {order.customerNote}
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Items
            </h3>
            <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2 font-bold">Product</th>
                    <th className="px-3 py-2 text-right font-bold">Qty</th>
                    <th className="px-3 py-2 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <td className="px-3 py-2 text-slate-700">{item.name}</td>
                      <td className="px-3 py-2 text-right text-slate-600 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-slate-900 tabular-nums">
                        {formatMoney(item.total, order.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                  {order.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-3 py-4 text-center text-slate-500"
                      >
                        No line items.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Notes
            </h3>
            <div className="mt-2 space-y-2">
              {order.notes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <p className="text-[10px] text-slate-400">{item.dateLabel}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {item.note}
                  </p>
                  {item.customerNote && (
                    <span className="mt-1 inline-flex rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-sky-700">
                      Customer note
                    </span>
                  )}
                </div>
              ))}
              {order.notes.length === 0 && (
                <p className="text-xs text-slate-500">No notes yet.</p>
              )}
            </div>

            <form className="mt-3 space-y-2" onSubmit={addNote}>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                placeholder="Add an internal note…"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-600">
                  <input
                    type="checkbox"
                    checked={customerNote}
                    onChange={(event) => setCustomerNote(event.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300"
                  />
                  Send to customer
                </label>
                <button
                  type="submit"
                  disabled={saving || !note.trim()}
                  className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Adding…" : "Add note"}
                </button>
              </div>
              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                  {error}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </Modal>
  );
}
