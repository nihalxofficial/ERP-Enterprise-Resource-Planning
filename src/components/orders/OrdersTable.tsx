"use client";

import type { ReactNode } from "react";
import { Checkbox, Chip } from "@heroui/react";
import Link from "next/link";
import { Eye, Pencil, ShoppingBag, Truck } from "lucide-react";
import Button from "@/components/ui/Button";
import TablePagination from "@/components/ui/TablePagination";
import { customerDetailHref } from "@/lib/customer-link";
import type { OrderListItem } from "@/types";

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function statusClass(status: string): string {
  if (status === "completed") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "processing") return "border-sky-200 bg-sky-50 text-sky-700";
  if (status === "pending" || status === "on-hold") return "border-amber-200 bg-amber-50 text-amber-700";
  if (["cancelled", "refunded", "failed"].includes(status)) return "border-rose-200 bg-rose-50 text-rose-700";
  return "border-slate-200 bg-slate-50 text-slate-600";
}

interface OrdersTableProps {
  orders: OrderListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  selectedIds: number[];
  bookingErrors?: Record<number, string>;
  onPageChange: (page: number) => void;
  onSelectionChange: (ids: number[]) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  canEdit?: boolean;
  canSelect?: boolean;
  canTrack?: boolean;
  toolbar?: ReactNode;
}

export default function OrdersTable({
  orders,
  currencySymbol,
  loading,
  page,
  perPage,
  totalPages,
  totalResults,
  selectedIds,
  bookingErrors,
  onPageChange,
  onSelectionChange,
  onView,
  onEdit,
  canEdit = true,
  canSelect = true,
  canTrack = true,
  toolbar,
}: OrdersTableProps) {
  const allSelected =
    orders.length > 0 && orders.every((order) => selectedIds.includes(order.id));

  const toggleOne = (id: number, checked: boolean) => {
    onSelectionChange(
      checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id),
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      {toolbar && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          {toolbar}
        </div>
      )}
      {orders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="w-10 px-4 py-3">
                  {canSelect && (
                    <Checkbox
                      aria-label="Select all orders on this page"
                      isSelected={allSelected}
                      onChange={(isSelected) =>
                        onSelectionChange(
                          isSelected ? orders.map((order) => order.id) : [],
                        )
                      }
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  )}
                </th>
                <th className="px-4 py-3 font-bold">Order</th>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Items</th>
                <th className="px-4 py-3 text-right font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Assignee</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {canSelect && (
                      <Checkbox
                        aria-label={`Select order ${order.number}`}
                        isSelected={selectedIds.includes(order.id)}
                        onChange={(isSelected) =>
                          toggleOne(order.id, isSelected)
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        #{order.number}
                      </Link>
                      {order.isDuplicate && (
                        <Chip
                          size="sm"
                          variant="soft"
                          color="warning"
                          className="shrink-0"
                        >
                          <Chip.Label className="whitespace-nowrap">
                            Duplicate
                            {order.duplicateCount && order.duplicateCount > 1
                              ? ` (${order.duplicateCount + 1})`
                              : ""}
                          </Chip.Label>
                        </Chip>
                      )}
                    </div>
                  </td>
                  <td className="max-w-[220px] px-4 py-3">
                    {(() => {
                      const href = customerDetailHref({
                        phone: order.phone,
                        email: order.email,
                        orderId: order.id,
                      });
                      if (!href) {
                        return (
                          <>
                            <p className="truncate text-xs font-semibold text-slate-800">
                              {order.customer}
                            </p>
                            <p className="truncate text-[10px] text-slate-400">
                              {order.email || order.phone || order.city || "—"}
                            </p>
                          </>
                        );
                      }
                      return (
                        <>
                          <Link
                            href={href}
                            className="block truncate text-xs font-semibold text-indigo-700 hover:underline"
                          >
                            {order.customer}
                          </Link>
                          <Link
                            href={href}
                            className="block truncate text-[10px] text-slate-500 hover:text-indigo-600 hover:underline"
                          >
                            {order.email || order.phone || order.city || "—"}
                          </Link>
                        </>
                      );
                    })()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass(order.status)}`}>
                      {order.status.replace(/-/g, " ")}
                    </span>
                    {bookingErrors?.[order.id] ? (
                      <p className="mt-1 max-w-[200px] text-[10px] font-medium text-rose-600">
                        {bookingErrors[order.id]}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">
                    {order.items}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {formatMoney(order.total, currencySymbol)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {order.dateLabel}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {order.assigneeName || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {canTrack && order.courierConsignmentId && (
                        <Button
                          isIconOnly
                          variant="courierSoft"
                          aria-label={`Track order ${order.number}`}
                          title="Track parcel"
                          href={`/courier/tracking?mode=${
                            order.courierInvoice ? "invoice" : "cid"
                          }&q=${encodeURIComponent(
                            order.courierInvoice ?? order.courierConsignmentId,
                          )}`}
                        >
                          <Truck />
                        </Button>
                      )}
                      <Button isIconOnly variant="tertiary" aria-label={`View order ${order.number}`} onClick={() => onView(order.id)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canEdit && (
                        <Button isIconOnly variant="tertiary" aria-label={`Edit order ${order.number}`} onClick={() => onEdit(order.id)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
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

      <TablePagination
        page={page}
        totalPages={totalPages}
        totalResults={totalResults}
        perPage={perPage}
        loading={loading}
        itemLabel="orders"
        onPageChange={onPageChange}
      />
    </div>
  );
}