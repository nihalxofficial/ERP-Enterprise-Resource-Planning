"use client";

import { ChevronLeft, ChevronRight, Eye, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import type { OrderListItem } from "@/types";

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

interface OrdersTableProps {
  orders: OrderListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function OrdersTable({
  orders,
  currencySymbol,
  loading,
  page,
  hasMore,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}: OrdersTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {orders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="px-5 py-3 font-bold">Order</th>
                <th className="px-5 py-3 font-bold">Customer</th>
                <th className="px-5 py-3 font-bold">Status</th>
                <th className="px-5 py-3 text-right font-bold">Items</th>
                <th className="px-5 py-3 text-right font-bold">Total</th>
                <th className="px-5 py-3 font-bold">Date</th>
                <th className="px-5 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-semibold text-indigo-700">
                      #{order.number}
                    </span>
                  </td>
                  <td className="max-w-[220px] px-5 py-4">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {order.customer}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {order.email || order.phone || order.city || "—"}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass(order.status)}`}
                    >
                      {order.status.replace(/-/g, " ")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right text-xs text-slate-600 tabular-nums">
                    {order.items}
                  </td>
                  <td className="px-5 py-4 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {formatMoney(order.total, currencySymbol)}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {order.dateLabel}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView(order.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                        aria-label={`View order ${order.number}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(order.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
                        aria-label={`Edit order ${order.number}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(order.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete order ${order.number}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            {loading ? "Loading orders…" : "No orders in this view"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a wider date range or clear the filters.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-3">
        <span className="text-[11px] text-slate-500">
          Page {page}
          {orders.length > 0 ? ` · ${orders.length} orders shown` : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || loading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={!hasMore || loading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
