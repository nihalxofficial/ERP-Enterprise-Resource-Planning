"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowLeft, Pencil, Send, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";

interface LoadedOrder {
  id: number;
  number: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  total: number;
  note: string;
}

export default function CourierManageView() {
  const router = useRouter();
  const [orderIdInput, setOrderIdInput] = useState("");
  const [order, setOrder] = useState<LoadedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrder = async () => {
    const id = Number(orderIdInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      setError("Enter a valid WooCommerce Order ID.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      const data = (await response.json()) as {
        id?: number;
        number?: string;
        customer?: {
          firstName?: string;
          lastName?: string;
          phone?: string;
          address?: string;
          city?: string;
        };
        total?: number;
        note?: string;
        error?: string;
      };

      if (!response.ok || !data.id) {
        throw new Error(data.error ?? "Order could not be loaded.");
      }

      setOrder({
        id: data.id,
        number: data.number ?? String(data.id),
        firstName: data.customer?.firstName ?? "",
        lastName: data.customer?.lastName ?? "",
        phone: data.customer?.phone ?? "",
        address: data.customer?.address ?? "",
        city: data.customer?.city ?? "",
        total: Number(data.total) || 0,
        note: data.note ?? "",
      });
    } catch (requestError) {
      setOrder(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  const saveWooOrder = async () => {
    if (!order) return;
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billing: {
            first_name: order.firstName,
            last_name: order.lastName,
            phone: order.phone,
            address_1: order.address,
            city: order.city,
          },
          customer_note: order.note,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be updated.");
      }

      setSuccess("WooCommerce order updated. You can now resend it as a new SteadFast parcel.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be updated.",
      );
    } finally {
      setSaving(false);
    }
  };

  const resendParcel = async () => {
    if (!order) return;
    setResending(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/courier/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoice: `${order.number}-R`,
          recipientName: `${order.firstName} ${order.lastName}`.trim() || "Customer",
          recipientPhone: order.phone,
          recipientAddress: [order.address, order.city].filter(Boolean).join(", "),
          codAmount: order.total,
          note: order.note,
        }),
      });
      const payload = (await response.json()) as {
        consignmentId?: string;
        trackingCode?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Parcel resend failed.");
      }

      setSuccess(
        `Parcel resent! New Consignment ID: ${payload.consignmentId} · Tracking: ${payload.trackingCode}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Parcel resend failed.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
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
          Order edit &amp; parcel resend
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Edit WooCommerce customer details, phone, address, or zone and resend as a new SteadFast consignment.
        </p>
      </div>

      <DbNotice message="Saving Cancel Request logs, COD/Zone change logs, Internal Parcel Notes, and Resend history links requires a database. SteadFast does not allow editing or cancelling booked parcels via API." />

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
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
          <Button variant="primary" isPending={loading} onClick={loadOrder}>
            <Search className="h-3.5 w-3.5" />
            Load order
          </Button>
        </div>
      </div>

      {error && (
        <Card className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      {success && (
        <Card className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 shadow-none">
          {success}
        </Card>
      )}

      {order && (
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <div className="mb-4 flex items-center gap-2">
            <Pencil className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Order #{order.number}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              name="firstName"
              value={order.firstName}
              onChange={(value) => setOrder({ ...order, firstName: value })}
            >
              <Label>First name</Label>
              <Input />
            </TextField>

            <TextField
              name="lastName"
              value={order.lastName}
              onChange={(value) => setOrder({ ...order, lastName: value })}
            >
              <Label>Last name</Label>
              <Input />
            </TextField>

            <TextField
              name="phone"
              value={order.phone}
              onChange={(value) => setOrder({ ...order, phone: value })}
            >
              <Label>Phone</Label>
              <Input />
            </TextField>

            <TextField
              name="city"
              value={order.city}
              onChange={(value) => setOrder({ ...order, city: value })}
            >
              <Label>Zone / City</Label>
              <Input />
            </TextField>

            <div className="sm:col-span-2">
              <TextField
                name="address"
                value={order.address}
                onChange={(value) => setOrder({ ...order, address: value })}
              >
                <Label>Delivery address</Label>
                <TextArea rows={2} />
              </TextField>
            </div>

            <TextField
              name="total"
              type="number"
              value={String(order.total)}
              onChange={(value) =>
                setOrder({ ...order, total: Number(value) || 0 })
              }
            >
              <Label>COD Amount (for resend)</Label>
              <Input min={0} />
            </TextField>

            <TextField
              name="note"
              value={order.note}
              onChange={(value) => setOrder({ ...order, note: value })}
            >
              <Label>Order / Courier note</Label>
              <Input />
            </TextField>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" isPending={saving} onClick={saveWooOrder}>
              Save to WooCommerce
            </Button>
            <Button variant="primary" isPending={resending} onClick={resendParcel}>
              <Send className="h-3.5 w-3.5" />
              Resend parcel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
