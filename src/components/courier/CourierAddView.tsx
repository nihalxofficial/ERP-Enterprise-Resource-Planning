"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Checkbox, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowLeft, PackagePlus, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatMoney } from "@/lib/format";
import type { UnbookedWooOrder } from "@/types";

export default function CourierAddView({
  unbookedOrders,
  currencySymbol,
}: {
  unbookedOrders: UnbookedWooOrder[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    invoice: "",
    recipientName: "",
    recipientPhone: "",
    recipientAddress: "",
    codAmount: "0",
    note: "",
  });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [error, setError] = useState("");
  const [resultMessage, setResultMessage] = useState("");

  const setField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const prefillFromOrder = (order: UnbookedWooOrder) => {
    setForm({
      invoice: order.number,
      recipientName: order.customerName,
      recipientPhone: order.phone,
      recipientAddress: order.address,
      codAmount: String(order.codAmount),
      note: "",
    });
  };

  const submitSingle = async () => {
    setSaving(true);
    setError("");
    setResultMessage("");

    try {
      const response = await fetch("/api/courier/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoice: form.invoice,
          recipientName: form.recipientName,
          recipientPhone: form.recipientPhone,
          recipientAddress: form.recipientAddress,
          codAmount: Number(form.codAmount) || 0,
          note: form.note,
        }),
      });
      const payload = (await response.json()) as {
        consignmentId?: string;
        trackingCode?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Parcel could not be booked.");
      }

      setResultMessage(
        `Booked parcel! Consignment ID: ${payload.consignmentId} · Tracking: ${payload.trackingCode}`,
      );
      setForm({
        invoice: "",
        recipientName: "",
        recipientPhone: "",
        recipientAddress: "",
        codAmount: "0",
        note: "",
      });
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Parcel could not be booked.",
      );
    } finally {
      setSaving(false);
    }
  };

  const submitBulk = async () => {
    const chosen = unbookedOrders.filter((o) => selectedIds.includes(o.id));
    if (chosen.length === 0) return;

    setBulkSaving(true);
    setError("");
    setResultMessage("");

    try {
      const response = await fetch("/api/courier/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: chosen.map((order) => ({
            invoice: order.number,
            recipientName: order.customerName,
            recipientPhone: order.phone,
            recipientAddress: order.address,
            codAmount: order.codAmount,
          })),
        }),
      });
      const payload = (await response.json()) as {
        succeeded?: number;
        failed?: number;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Bulk booking failed.");
      }

      setResultMessage(
        `Bulk booking finished: ${payload.succeeded ?? 0} succeeded, ${payload.failed ?? 0} failed.`,
      );
      setSelectedIds([]);
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Bulk booking failed.",
      );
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
          onClick={() => router.push("/courier")}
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

      {error && (
        <Card className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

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
            <TextField
              isRequired
              name="invoice"
              value={form.invoice}
              onChange={(value) => setField("invoice", value)}
            >
              <Label>Invoice / Order #</Label>
              <Input placeholder="e.g. 569" />
            </TextField>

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
                name="recipientAddress"
                value={form.recipientAddress}
                onChange={(value) => setField("recipientAddress", value)}
              >
                <Label>Recipient address</Label>
                <TextArea rows={2} />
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
            <Button variant="primary" isPending={saving} onClick={submitSingle}>
              <Send className="h-3.5 w-3.5" />
              Book parcel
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
                variant="primary"
                isPending={bulkSaving}
                onClick={submitBulk}
              >
                Bulk book ({selectedIds.length})
              </Button>
            )}
          </div>

          {unbookedOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No unbooked processing orders found.
            </p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {unbookedOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-start justify-between gap-2 soft-inset rounded-xl border border-slate-200/70 bg-white/70 p-3 text-xs hover:bg-slate-50"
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
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        #{order.number} · {order.customerName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {order.phone} · {formatMoney(order.codAmount, currencySymbol)}
                      </p>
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
