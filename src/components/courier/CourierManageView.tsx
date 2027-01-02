"use client";

import { useEffect, useState } from "react";
import { Card, Chip, Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, Eye, Pencil, Save, Search, Send } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DuplicatePurchaseDialog from "@/components/courier/DuplicatePurchaseDialog";
import { useDuplicatePurchaseGuard } from "@/components/courier/useDuplicatePurchaseGuard";
import FilterSelect from "@/components/ui/FilterSelect";
import { resendSteadfastOrder } from "@/lib/action/courier";
import { checkRecentDuplicateOrders } from "@/lib/action/courier-duplicates";
import { loadOrderDetail, updateOrder } from "@/lib/action/orders";
import { BD_STATE_OPTIONS, toBdStateCode } from "@/lib/bd-districts";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";
import { displaySize, normalizeSize } from "@/lib/size";
import { EDITABLE_ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type {
  DuplicatePurchaseCheck,
  OrderDetail,
  SteadfastCreateOrderInput,
  WooOrderStatus,
} from "@/types";

interface EditableOrder {
  id: number;
  number: string;
  status: string;
  name: string;
  phone: string;
  address: string;
  state: string;
  invoice: string;
  customerNote: string;
  codAmount: number;
  total: number;
  size: string;
  currencySymbol: string;
  city: string;
  postcode: string;
  itemsSummary: string;
}

export default function CourierManageView() {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [order, setOrder] = useState<EditableOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [invoiceError, setInvoiceError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  } = useDuplicatePurchaseGuard();

  const loadOrder = async (rawId?: string) => {
    const id = Number((rawId ?? orderIdInput).trim());
    if (!Number.isInteger(id) || id <= 0) {
      setError("Enter a valid WooCommerce Order ID.");
      return;
    }

    setLoading(true);
    setError("");
    setInvoiceError("");
    setSuccess("");

    try {
      const data: OrderDetail = await loadOrderDetail(id);

      if (!data.id) {
        throw new Error("Order could not be loaded.");
      }

      const editable: EditableOrder = {
        id: data.id,
        number: data.number || String(data.id),
        status: data.status || "processing",
        name:
          data.customerName ||
          [data.firstName, data.lastName].filter(Boolean).join(" "),
        phone: data.phone ?? "",
        address: data.address1 || data.address || "",
        state: toBdStateCode(data.state ?? ""),
        invoice: data.invoice || data.number || String(data.id),
        customerNote: data.customerNote ?? "",
        codAmount: Number(data.codCap) || 0,
        total: Number(data.total) || 0,
        size: normalizeSize(data.size),
        currencySymbol: data.currencySymbol || "à§³",
        city: data.city ?? "",
        postcode: data.postcode ?? "",
        itemsSummary: (data.items ?? [])
          .map(
            (item) =>
              `${item.name}${
                normalizeSize(item.size)
                  ? ` (${normalizeSize(item.size)})`
                  : ""
              } × ${item.quantity}`,
          )
          .join(", "),
      };
      setOrder(editable);
    } catch (requestError) {
      setOrder(null);
      setError(
        getErrorMessage(requestError, "Order could not be loaded."),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const queryOrderId =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("orderId") ?? ""
        : "";
    if (queryOrderId) {
      setOrderIdInput(queryOrderId);
      void loadOrder(queryOrderId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveWooOrder = async () => {
    if (!order) return;
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateOrder(order.id, {
        status: order.status as WooOrderStatus,
        codAmount: order.codAmount,
        name: order.name,
        phone: order.phone,
        address: order.address,
        state: order.state,
        invoice: order.invoice,
        customerNote: order.customerNote,
      });

      setSuccess(
        `WooCommerce Order #${order.number} updated. You can now resend it as a new SteadFast parcel if needed.`,
      );
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Order could not be updated."),
      );
    } finally {
      setSaving(false);
    }
  };

  const runResend = async (force: boolean) => {
    if (!order) return;
    const current = order;
    setResending(true);
    setError("");
    setInvoiceError("");
    setSuccess("");

    const typedInvoice = current.invoice.trim();
    if (!typedInvoice) {
      const msg = "Invoice is required.";
      setInvoiceError(msg);
      toast.error(msg);
      setResending(false);
      return;
    }

    const districtLabel =
      BD_STATE_OPTIONS.find((option) => option.value === current.state)?.label ??
      current.state;
    const input: SteadfastCreateOrderInput = {
      invoice: typedInvoice,
      orderId: current.id,
      originalInvoice: current.number,
      recipientName: current.name.trim() || "Customer",
      recipientPhone: current.phone,
      recipientAddress: [
        current.address,
        current.city,
        districtLabel,
        current.postcode,
      ]
        .filter(Boolean)
        .join(", "),
      codAmount: current.codAmount,
      note: current.customerNote,
      force,
    };

    try {
      const outcome = await resendSteadfastOrder(input);

      if (outcome.status === "needs-confirmation") {
        setConfirmMessage(outcome.message);
        setConfirmOpen(true);
        return;
      }

      if (outcome.status === "error") {
        if (outcome.field === "invoice") {
          setInvoiceError(outcome.message);
        }
        setError(outcome.message);
        toast.error(outcome.message);
        return;
      }

      setSuccess(
        `Parcel resent! New Consignment ID: ${outcome.result.consignmentId} · Tracking: ${outcome.result.trackingCode}`,
      );
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Parcel resend failed.");
      setError(message);
      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  const resendParcel = async () => {
    if (!order) return;
    setResending(true);
    try {
      let duplicate: DuplicatePurchaseCheck | undefined;
      try {
        const checks = await checkRecentDuplicateOrders([order.id], {
          ignoreBookingState: true,
        });
        duplicate = checks.find((check) => check.requiresConfirmation);
      } catch {
        // Pre-check failure must not block the existing resend flow.
      }
      if (duplicate) {
        const confirmed = await askDuplicateConfirmation(duplicate);
        if (!confirmed) {
          setResending(false);
          return;
        }
      }
    } catch {
      setResending(false);
      return;
    }
    void runResend(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          href="/courier"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Order edit &amp; parcel resend
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Load a WooCommerce order by ID to edit customer/zone details on the same order and resend as a new SteadFast consignment.
        </p>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField
              name="orderId"
              value={orderIdInput}
              onChange={setOrderIdInput}
            >
              <Label>WooCommerce Order ID</Label>
              <Input placeholder="e.g. 569" />
            </TextField>
          </div>
          <Button variant="info" isPending={loading}             onClick={() => void loadOrder()}>
            <Search />
            Load order
          </Button>
        </div>
      </div>

      {error && (
        <Card className="soft-inset rounded-2xl border border-rose-200/80 bg-rose-50/80 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      {success && (
        <Card className="soft-inset rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs text-emerald-700 shadow-none">
          {success}
        </Card>
      )}

      {order && (
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Pencil className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Order #{order.number}
              </h2>
              <Chip size="sm" variant="soft" color="accent">
                <Chip.Label>{order.status}</Chip.Label>
              </Chip>
            </div>
            {order.itemsSummary && (
              <p className="text-[11px] text-slate-500">
                Items: {order.itemsSummary}
              </p>
            )}
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2.5">
            <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-500">
                Order total
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900 tabular-nums">
                {formatMoney(order.total, order.currencySymbol)}
              </p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-500">
                COD amount
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900 tabular-nums">
                {formatMoney(order.codAmount, order.currencySymbol)}
              </p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-500">Size</p>
              <p
                className="mt-1 truncate text-sm font-semibold text-slate-900"
                title={order.size || undefined}
              >
                {order.size || "—"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FilterSelect
              label="Status"
              value={order.status}
              options={[...EDITABLE_ORDER_STATUS_OPTIONS]}
              className="w-full"
              onChange={(value) => setOrder({ ...order, status: value })}
            />

            <TextField
              name="codAmount"
              type="number"
              value={String(order.codAmount)}
              onChange={(value) =>
                setOrder({ ...order, codAmount: Number(value) || 0 })
              }
            >
              <Label>COD amount</Label>
              <Input type="number" min={0} step="0.01" />
            </TextField>

            <TextField
              name="name"
              value={order.name}
              onChange={(value) => setOrder({ ...order, name: value })}
            >
              <Label>Name</Label>
              <Input />
            </TextField>

            <TextField
              name="phone"
              value={order.phone}
              onChange={(value) => setOrder({ ...order, phone: value })}
            >
              <Label>Phone</Label>
              <Input placeholder="01XXXXXXXXX" />
            </TextField>

            <TextField
              name="address"
              value={order.address}
              onChange={(value) => setOrder({ ...order, address: value })}
            >
              <Label>Address</Label>
              <Input />
            </TextField>

            <FilterSelect
              label="District / State"
              className="w-full"
              value={order.state}
              options={[...BD_STATE_OPTIONS]}
              onChange={(value) => setOrder({ ...order, state: value })}
            />

            <div className="sm:col-span-2">
              <TextField
                name="invoice"
                isInvalid={Boolean(invoiceError)}
                value={order.invoice}
                onChange={(value) => {
                  setInvoiceError("");
                  setOrder({ ...order, invoice: value });
                }}
              >
                <Label>Invoice</Label>
                <Input placeholder="Custom invoice" />
              </TextField>
              {invoiceError && (
                <p className="mt-1 text-[11px] font-medium leading-4 text-rose-600">
                  {invoiceError}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <TextField
                name="customerNote"
                value={order.customerNote}
                onChange={(value) =>
                  setOrder({ ...order, customerNote: value })
                }
              >
                <Label>Customer note</Label>
                <Input placeholder="Note shown to the customer" />
              </TextField>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" href={`/orders/${order.id}`}>
              <Eye />
              View order
            </Button>
            <Button variant="primary" isPending={saving} onClick={saveWooOrder}>
              <Save />
              Save to WooCommerce
            </Button>
            <Button variant="courier" isPending={resending} onClick={resendParcel}>
              <Send />
              Resend parcel
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Previous parcel still active"
        description={
          confirmMessage ||
          "The previous parcel has not returned yet. Resend anyway?"
        }
        confirmLabel="Resend anyway"
        status="warning"
        busy={resending}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void runResend(true);
        }}
      />

      <DuplicatePurchaseDialog
        key={pendingDuplicate?.orderId ?? "duplicate-none"}
        check={pendingDuplicate}
        onConfirm={() => {
          if (pendingDuplicate) {
            resolveDuplicateConfirmation(true, pendingDuplicate.orderId);
          }
        }}
        onCancel={() => {
          if (pendingDuplicate) {
            resolveDuplicateConfirmation(false, pendingDuplicate.orderId);
          }
        }}
      />
    </div>
  );
}
