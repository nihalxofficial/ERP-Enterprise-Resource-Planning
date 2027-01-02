"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Checkbox,
  Chip,
  Label,
  TextArea,
  TextField,
} from "@heroui/react";
import {
  Activity,
  ArrowLeft,
  ClipboardList,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import OrderEditDialog from "./OrderEditDialog";
import { createOrderNote } from "@/lib/action/orders";
import { getErrorMessage } from "@/lib/core/errors";
import { customerDetailHref } from "@/lib/customer-link";
import { formatMoney } from "@/lib/format";
import { displaySize } from "@/lib/size";
import type { OrderDetail, OrderTimelineItem } from "@/types";

type ChipColor = "default" | "accent" | "success" | "warning" | "danger";

function statusColor(status: string): ChipColor {
  if (status === "completed") return "success";
  if (status === "processing") return "accent";
  if (status === "pending" || status === "on-hold") return "warning";
  if (["cancelled", "refunded", "failed"].includes(status)) return "danger";
  return "default";
}

function timelineDotClass(type: string): string {
  switch (type) {
    case "status":
      return "bg-indigo-500 ring-indigo-100";
    case "booking":
      return "bg-sky-500 ring-sky-100";
    case "resend":
      return "bg-violet-500 ring-violet-100";
    case "return":
      return "bg-amber-500 ring-amber-100";
    case "tracking":
      return "bg-emerald-500 ring-emerald-100";
    case "woo":
      return "bg-purple-500 ring-purple-100";
    case "received":
      return "bg-teal-500 ring-teal-100";
    case "restock":
      return "bg-lime-600 ring-lime-100";
    case "edit":
      return "bg-blue-500 ring-blue-100";
    case "assign":
      return "bg-fuchsia-500 ring-fuchsia-100";
    case "refund":
      return "bg-rose-500 ring-rose-100";
    case "note":
      return "bg-slate-400 ring-slate-100";
    default:
      return "bg-slate-400 ring-slate-100";
  }
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-1.5 last:border-0">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className="text-right text-[11px] font-semibold text-slate-800">
        {value || "—"}
      </span>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "rose" | "emerald" | "slate";
}) {
  const toneClass =
    tone === "rose"
      ? "text-rose-600"
      : tone === "emerald"
        ? "text-emerald-600"
        : "text-slate-900";
  return (
    <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-sm font-bold tabular-nums ${toneClass}`}>
        {value}
      </p>
    </Card>
  );
}

export default function OrderDetailView({
  detail,
  timeline,
  assigneeName = "",
}: {
  detail: OrderDetail;
  timeline: OrderTimelineItem[];
  assigneeName?: string;
}) {
  const router = useRouter();
  const { can } = usePermissions();
  const canEdit = can("orders.edit");
  const [note, setNote] = useState("");
  const [customerNote, setCustomerNote] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editKey, setEditKey] = useState(0);

  const addNote = async (event: FormEvent) => {
    event.preventDefault();
    if (!note.trim()) return;

    setSavingNote(true);
    try {
      await createOrderNote(detail.id, {
        note: note.trim(),
        customerNote,
      });
      setNote("");
      setCustomerNote(false);
      toast.success("Note added.");
      router.refresh();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Note could not be added."));
    } finally {
      setSavingNote(false);
    }
  };

  const fullAddress = [
    detail.address1,
    detail.address2,
    detail.city,
    detail.state,
    detail.postcode,
    detail.country,
  ]
    .filter(Boolean)
    .join(", ") || "—";

  const codLabel =
    detail.codCap === 0
      ? detail.paid
        ? "Paid"
        : "No COD"
      : formatMoney(detail.codCap, detail.currencySymbol);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" href="/orders">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to orders
        </Button>
        {canEdit && (
          <Button
            variant="secondary"
            onClick={() => {
              setEditKey((key) => key + 1);
              setEditOpen(true);
            }}
          >
            <Pencil />
            Edit order
          </Button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Order #{detail.number}
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {detail.dateLabel}
                    {detail.paymentMethod !== "—"
                      ? ` · ${detail.paymentMethod}`
                      : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip color={statusColor(detail.status)} size="sm" variant="soft">
                  <Chip.Label>{detail.status.replace(/-/g, " ")}</Chip.Label>
                </Chip>
                <Chip
                  color={
                    detail.paid
                      ? "success"
                      : codLabel === "No COD"
                        ? "default"
                        : "warning"
                  }
                  size="sm"
                  variant="soft"
                >
                  <Chip.Label>
                    {detail.paid
                      ? "Paid"
                      : codLabel === "No COD"
                        ? "No COD"
                        : "Unpaid"}
                  </Chip.Label>
                </Chip>
                {assigneeName && (
                  <Chip color="accent" size="sm" variant="soft">
                    <Chip.Label>Assigned: {assigneeName}</Chip.Label>
                  </Chip>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Order total"
                value={formatMoney(detail.total, detail.currencySymbol)}
              />
              <StatCard
                label="COD amount"
                value={codLabel}
                tone={detail.codCap > 0 ? "rose" : "emerald"}
              />
              <StatCard
                label="Refunded"
                value={formatMoney(detail.refundedTotal, detail.currencySymbol)}
                tone={detail.refundedTotal > 0 ? "rose" : "slate"}
              />
              <StatCard
                label="Items"
                value={String(
                  detail.items.reduce((sum, item) => sum + item.quantity, 0),
                )}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <StatCard
                label="Subtotal"
                value={formatMoney(detail.subtotal, detail.currencySymbol)}
              />
              <StatCard
                label="Shipping"
                value={formatMoney(detail.shippingTotal, detail.currencySymbol)}
              />
              <StatCard
                label="Discount"
                value={formatMoney(detail.discountTotal, detail.currencySymbol)}
              />
            </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4">
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
              <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Customer
              </h2>
              {(() => {
                const href = customerDetailHref({
                  phone: detail.phone,
                  email: detail.email,
                  orderId: detail.id,
                });
                return (
                  <>
                    {href ? (
                      <Link
                        href={href}
                        className="mt-3 block text-sm font-semibold text-indigo-700 hover:underline"
                      >
                        {detail.customerName}
                      </Link>
                    ) : (
                      <p className="mt-3 text-sm font-semibold text-slate-900">
                        {detail.customerName}
                      </p>
                    )}
                    {detail.company && (
                      <p className="text-[11px] text-slate-500">{detail.company}</p>
                    )}
                    <div className="mt-2 space-y-1 text-[11px] text-slate-600">
                      <p className="inline-flex items-center gap-1.5">
                        <Phone className="h-3 w-3 text-slate-400" />
                        {href && detail.phone ? (
                          <Link
                            href={href}
                            className="hover:text-indigo-600 hover:underline"
                          >
                            {detail.phone}
                          </Link>
                        ) : (
                          detail.phone || "No phone"
                        )}
                      </p>
                      <p className="inline-flex items-center gap-1.5">
                        <Mail className="h-3 w-3 text-slate-400" />
                        {detail.email || "No email"}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                        <span>{fullAddress}</span>
                      </p>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
              <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Wallet className="h-3.5 w-3.5 text-slate-400" />
                Payment
              </h2>
              <div className="mt-2">
                <InfoRow label="Method" value={detail.paymentMethod} />
                <InfoRow
                  label="Status"
                  value={detail.paid ? "Paid" : "Unpaid"}
                />
                <InfoRow label="Paid at" value={detail.datePaidLabel} />
                <InfoRow
                  label="Completed at"
                  value={detail.dateCompletedLabel}
                />
                <InfoRow
                  label="Transaction"
                  value={detail.transactionId || "—"}
                />
                <InfoRow
                  label="Currency"
                  value={detail.currency || detail.currencySymbol || "—"}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
              <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Truck className="h-3.5 w-3.5 text-slate-400" />
                SteadFast courier
              </h2>
              {detail.courier.consignmentId || detail.courier.trackingCode ? (
                <div className="mt-2">
                  <InfoRow
                    label="Consignment"
                    value={detail.courier.consignmentId}
                  />
                  <InfoRow
                    label="Tracking"
                    value={detail.courier.trackingCode}
                  />
                  <InfoRow label="Status" value={detail.courier.status} />
                </div>
              ) : (
                <p className="mt-3 text-[11px] text-slate-500">
                  No SteadFast parcel booked for this order.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
            <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Items
            </h2>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2 font-bold">Product</th>
                    <th className="px-3 py-2 font-bold">Size</th>
                    <th className="px-3 py-2 font-bold">SKU</th>
                    <th className="px-3 py-2 text-right font-bold">Qty</th>
                    <th className="px-3 py-2 text-right font-bold">Unit</th>
                    <th className="px-3 py-2 text-right font-bold">Subtotal</th>
                    <th className="px-3 py-2 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {detail.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 text-xs text-slate-700">
                        {item.name}
                      </td>
                      <td className="px-3 py-2 text-xs font-medium text-slate-600">
                        {displaySize(item.size)}
                      </td>
                      <td className="px-3 py-2 font-mono text-[10px] text-slate-500">
                        {item.sku || "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-xs text-slate-600 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2 text-right text-xs text-slate-600 tabular-nums">
                        {formatMoney(item.price, detail.currencySymbol)}
                      </td>
                      <td className="px-3 py-2 text-right text-xs text-slate-600 tabular-nums">
                        {formatMoney(item.subtotal, detail.currencySymbol)}
                      </td>
                      <td className="px-3 py-2 text-right text-xs font-semibold text-slate-900 tabular-nums">
                        {formatMoney(item.total, detail.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                  {detail.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-3 py-6 text-center text-xs text-slate-500"
                      >
                        No line items.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {detail.customerNote && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Customer note
                </p>
                {detail.customerNote}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
            <h2 className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
              Add note
            </h2>

            {canEdit && (
              <form
                id="order-detail-note-form"
                className="space-y-2"
                onSubmit={addNote}
              >
              <TextField name="note" value={note} onChange={setNote}>
                <Label>Add a note</Label>
                <TextArea rows={2} placeholder="Add an internal note…" />
              </TextField>
              <div className="flex items-center justify-between gap-3">
                <Checkbox
                  aria-label="Send to customer"
                  name="customerNote"
                  isSelected={customerNote}
                  onChange={setCustomerNote}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    Send to customer
                  </Checkbox.Content>
                </Checkbox>
                <Button
                  type="submit"
                  form="order-detail-note-form"
                  variant="successSoft"
                  size="sm"
                  isPending={savingNote}
                  disabled={!note.trim()}
                >
                  <Plus />
                  Add note
                </Button>
              </div>
              </form>
            )}
          </div>

          {detail.notes.length > 0 && (
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
              <h2 className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                WooCommerce notes
              </h2>
              <ul className="space-y-2">
                {detail.notes.map((noteItem) => (
                  <li
                    key={noteItem.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        {noteItem.dateLabel}
                      </span>
                      {noteItem.customerNote && (
                        <span className="text-[10px] font-semibold text-indigo-600">
                          Customer note
                        </span>
                      )}
                    </div>
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {noteItem.note}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Activity className="h-3.5 w-3.5 text-slate-400" />
                Tracking updates
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                {timeline.length}
              </span>
            </div>
            <div className="timeline-scroll max-h-[calc(100vh-13rem)] overflow-y-auto pr-1">
              <ol className="relative space-y-3">
                {timeline.map((item, index) => {
                  const latest = index === 0;
                  return (
                    <li key={item.id} className="relative pl-5">
                      {index < timeline.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[5px] top-3 h-[calc(100%+0.75rem)] w-px bg-slate-200"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full ring-4 ${
                          latest
                            ? "bg-emerald-500 ring-emerald-100"
                            : timelineDotClass(item.type)
                        }`}
                      />
                      <div
                        className={`rounded-lg border p-2.5 ${
                          latest
                            ? "border-emerald-200 bg-emerald-50/60"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              latest ? "text-emerald-600" : "text-indigo-600"
                            }`}
                          >
                            {item.type.replace(/_/g, " ")}
                          </span>
                          <p className="text-[10px] text-slate-400">
                            {formatDateTime(item.createdAt)}
                          </p>
                        </div>
                        <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-slate-700">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.actor || "System"}
                        </p>
                      </div>
                    </li>
                  );
                })}
                {timeline.length === 0 && (
                  <li>
                    <p className="pl-5 text-xs text-slate-500">
                      No updates yet.
                    </p>
                  </li>
                )}
              </ol>
            </div>
            {timeline.length > 10 && (
              <p className="mt-2 text-center text-[10px] text-slate-400">
                Scroll to see all {timeline.length} updates
              </p>
            )}
          </div>
        </div>
      </div>

      <OrderEditDialog
        key={`edit-${detail.id}-${editKey}`}
        open={editOpen}
        order={detail}
        loading={false}
        onClose={() => setEditOpen(false)}
        onUpdated={() => router.refresh()}
      />
    </div>
  );
}
