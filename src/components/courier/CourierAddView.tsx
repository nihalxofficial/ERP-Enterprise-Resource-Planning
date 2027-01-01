"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Checkbox, Chip, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowLeft, PackagePlus, Truck } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import {
  createSteadfastBulkOrders,
  createSteadfastOrderOutcome,
} from "@/lib/action/courier";
import { checkRecentDuplicateOrders } from "@/lib/action/courier-duplicates";
import DuplicatePurchaseDialog from "@/components/courier/DuplicatePurchaseDialog";
import { useDuplicatePurchaseGuard } from "@/components/courier/useDuplicatePurchaseGuard";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";
import type { DuplicatePurchaseCheck, UnbookedWooOrder } from "@/types";

export default function CourierAddView({
  unbookedOrders,
  currencySymbol,
}: {
  unbookedOrders: UnbookedWooOrder[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    orderId: 0,
    invoice: "",
    recipientName: "",
    recipientPhone: "",
    recipientAddress: "",
    codAmount: "0",
    note: "",
  });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkErrors, setBulkErrors] = useState<Record<string, string>>({});
  const [invoiceError, setInvoiceError] = useState("");
  const [saving, setSaving] = useState(false);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  } = useDuplicatePurchaseGuard();

  const setField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "invoice") setInvoiceError("");
  };

  const prefillFromOrder = (order: UnbookedWooOrder) => {
    setInvoiceError("");
    setForm({
      orderId: order.id,
      invoice: order.number,
      recipientName: order.customerName,
      recipientPhone: order.phone,
      recipientAddress: order.address,
      codAmount: String(order.codAmount),
      note: "",
    });
  };

  const submitSingle = async () => {
    if (
      !form.invoice.trim() ||
      !form.recipientName.trim() ||
      !form.recipientPhone.trim() ||
      form.recipientAddress.trim().length < 10
    ) {
      toast.error(
        "Fill invoice, recipient, phone and a complete recipient address (at least 10 characters).",
      );
      return;
    }
    setSaving(true);
    setResultMessage("");
    setInvoiceError("");

    try {
      if (form.orderId > 0) {
        let duplicate: DuplicatePurchaseCheck | undefined;
        try {
          const checks = await checkRecentDuplicateOrders([form.orderId]);
          duplicate = checks.find((check) => check.requiresConfirmation);
        } catch {
          // Pre-check failure must not block the existing booking flow.
        }
        if (duplicate) {
          const confirmed = await askDuplicateConfirmation(duplicate);
          if (!confirmed) return;
        }
      }

      const outcome = await createSteadfastOrderOutcome({
        orderId: form.orderId || undefined,
        invoice: form.invoice,
        recipientName: form.recipientName,
        recipientPhone: form.recipientPhone,
        recipientAddress: form.recipientAddress,
        codAmount: Number(form.codAmount) || 0,
        note: form.note,
      });

      if (outcome.status === "error") {
        if (outcome.field === "invoice") {
          setInvoiceError(outcome.message);
        }
        toast.error(outcome.message);
        return;
      }

      const result = outcome.result;
      setResultMessage(
        `Booked parcel! Consignment ID: ${result.consignmentId} · Tracking: ${result.trackingCode}`,
      );
      setForm({
        orderId: 0,
        invoice: "",
        recipientName: "",
        recipientPhone: "",
        recipientAddress: "",
        codAmount: "0",
        note: "",
      });
      router.refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, "Parcel could not be booked."),
      );
    } finally {
      setSaving(false);
    }
  };

  const submitBulk = async () => {
    const chosen = unbookedOrders.filter((o) => selectedIds.includes(o.id));
    if (chosen.length === 0) return;

    setBulkSaving(true);
    setResultMessage("");
    setBulkErrors({});

    try {
      let duplicateChecks: DuplicatePurchaseCheck[] = [];
      try {
        duplicateChecks = await checkRecentDuplicateOrders(
          chosen.map((order) => order.id),
        );
      } catch {
        // Pre-check failure must not block the existing booking flow.
        duplicateChecks = [];
      }

      const duplicateById = new Map(
        duplicateChecks
          .filter((check) => check.requiresConfirmation)
          .map((check) => [check.orderId, check]),
      );
      const normalOrders = chosen.filter(
        (order) => !duplicateById.has(order.id),
      );

      const errorsByInvoice: Record<string, string> = {};
      const failedOrderIds: number[] = [];
      let succeeded = 0;
      let failed = 0;

      if (normalOrders.length > 0) {
        const payload = await createSteadfastBulkOrders(
          normalOrders.map((order) => ({
            invoice: order.number,
            orderId: order.id,
            recipientName: order.customerName,
            recipientPhone: order.phone,
            recipientAddress: order.address,
            codAmount: order.codAmount,
          })),
        );

        succeeded += payload.succeeded ?? 0;
        failed += payload.failed ?? 0;

        for (const item of payload.results) {
          if (item.status === "success") continue;
          const itemKey = item.invoice.trim().toLowerCase();
          errorsByInvoice[itemKey] = item.error || "Booking failed.";
          const order = normalOrders.find(
            (entry) => entry.number.trim().toLowerCase() === itemKey,
          );
          if (order) failedOrderIds.push(order.id);
        }
      }

      for (const order of chosen) {
        const duplicate = duplicateById.get(order.id);
        if (!duplicate) continue;

        const orderKey = order.number.trim().toLowerCase();
        const confirmed = await askDuplicateConfirmation(duplicate);
        if (!confirmed) {
          errorsByInvoice[orderKey] =
            "Cancelled — duplicate purchase not confirmed.";
          failed += 1;
          failedOrderIds.push(order.id);
          continue;
        }

        const outcome = await createSteadfastOrderOutcome({
          invoice: order.number,
          orderId: order.id,
          recipientName: order.customerName,
          recipientPhone: order.phone,
          recipientAddress: order.address,
          codAmount: order.codAmount,
        });
        if (outcome.status === "ok") {
          succeeded += 1;
        } else {
          errorsByInvoice[orderKey] = outcome.message || "Booking failed.";
          failed += 1;
          failedOrderIds.push(order.id);
        }
      }

      setBulkErrors(errorsByInvoice);
      setSelectedIds(failedOrderIds);
      setResultMessage(
        `Bulk booking finished: ${succeeded} succeeded, ${failed} failed.${
          failedOrderIds.length ? " Failed rows are highlighted below." : ""
        }`,
      );

      if (succeeded > 0) {
        toast.success(
          `${succeeded} booking${succeeded === 1 ? "" : "s"} successful.`,
        );
      }
      if (failed > 0) {
        toast.error(
          `${failed} booking${failed === 1 ? "" : "s"} failed. Check the highlighted rows.`,
        );
      }

      router.refresh();
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Bulk booking failed.");
      setBulkErrors(
        Object.fromEntries(
          chosen.map((order) => [order.number.trim().toLowerCase(), message]),
        ),
      );
      setSelectedIds(chosen.map((order) => order.id));
      toast.error(message);
    } finally {
      setBulkSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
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
          Add booking
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Book a single parcel or bulk-book confirmed WooCommerce orders to SteadFast.
        </p>
      </div>

      {resultMessage && (
        <Card className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 shadow-none">
          {resultMessage}
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card lg:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <PackagePlus className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">Single parcel</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <TextField
                isRequired
                isInvalid={Boolean(invoiceError)}
                name="invoice"
                value={form.invoice}
                onChange={(value) => setField("invoice", value)}
              >
                <Label>Invoice / Order #</Label>
                <Input placeholder="e.g. 569" />
              </TextField>
              {invoiceError && (
                <p className="mt-1 text-[11px] font-medium leading-4 text-rose-600">
                  {invoiceError}
                </p>
              )}
            </div>

            <TextField
              isRequired
              name="codAmount"
              type="number"
              value={form.codAmount}
              onChange={(value) => setField("codAmount", value)}
            >
              <Label>COD amount ({currencySymbol})</Label>
              <Input min={0} />
            </TextField>

            <TextField
              isRequired
              name="recipientName"
              value={form.recipientName}
              onChange={(value) => setField("recipientName", value)}
            >
              <Label>Recipient name</Label>
              <Input />
            </TextField>

            <TextField
              isRequired
              name="recipientPhone"
              value={form.recipientPhone}
              onChange={(value) => setField("recipientPhone", value)}
            >
              <Label>Recipient phone</Label>
              <Input placeholder="017..." />
            </TextField>

            <div className="sm:col-span-2">
              <TextField
                isRequired
                fullWidth
                name="recipientAddress"
                value={form.recipientAddress}
                onChange={(value) => setField("recipientAddress", value)}
              >
                <Label>Recipient address</Label>
                <TextArea
                  className="w-full"
                  rows={2}
                  placeholder="House, road, area, city…"
                />
              </TextField>
            </div>

            <div className="sm:col-span-2">
              <TextField
                name="note"
                value={form.note}
                onChange={(value) => setField("note", value)}
              >
                <Label>Delivery note (optional)</Label>
                <Input placeholder="e.g. Call before delivery" />
              </TextField>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button variant="courier" isPending={saving} onClick={submitSingle}>
              <Truck />
              Send to Courier
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-slate-900">
                Unbooked Woo orders
              </h2>
              {unbookedOrders.length > 0 && (
                <Checkbox
                  aria-label="Select all unbooked orders"
                  isSelected={
                    selectedIds.length > 0 &&
                    selectedIds.length === unbookedOrders.length
                  }
                  onChange={(isSelected) =>
                    setSelectedIds(
                      isSelected ? unbookedOrders.map((order) => order.id) : [],
                    )
                  }
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    Select all
                  </Checkbox.Content>
                </Checkbox>
              )}
            </div>
            {selectedIds.length > 0 && (
              <Button
                size="sm"
                variant="courier"
                isPending={bulkSaving}
                onClick={submitBulk}
              >
                <Truck />
                Bulk send ({selectedIds.length})
              </Button>
            )}
          </div>

          {unbookedOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No unbooked processing orders found.
            </p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {unbookedOrders.map((order) => {
                const rowError =
                  bulkErrors[order.number.trim().toLowerCase()];

                return (
                  <div
                    key={order.id}
                    className={`flex items-start justify-between gap-2 soft-inset rounded-xl border p-3 text-xs ${
                      rowError
                        ? "border-rose-300 bg-rose-50/80"
                        : order.isDuplicate
                          ? "border-amber-200/90 bg-amber-50/50 hover:bg-amber-50/80"
                          : "border-slate-200/70 bg-white/70 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <Checkbox
                        aria-label={`Select order #${order.number}`}
                        isSelected={selectedIds.includes(order.id)}
                        onChange={(isSelected) =>
                          setSelectedIds((current) =>
                            isSelected
                              ? [...current, order.id]
                              : current.filter((id) => id !== order.id),
                          )
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="min-w-0 break-words font-semibold text-slate-800">
                            #{order.number} · {order.customerName}
                          </p>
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
                        <p className="truncate text-[11px] text-slate-500">
                          {order.phone} ·{" "}
                          {formatMoney(order.codAmount, currencySymbol)}
                        </p>
                        {rowError && (
                          <p className="mt-1 text-[11px] font-medium leading-4 text-rose-600">
                            {rowError}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="tertiary"
                      onClick={() => prefillFromOrder(order)}
                    >
                      Fill
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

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
