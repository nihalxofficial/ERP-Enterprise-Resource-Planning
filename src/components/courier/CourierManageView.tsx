"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowLeft, Pencil, Search, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { createSteadfastOrder } from "@/lib/action/courier";
import { recordCourierChange } from "@/lib/action/operations";
import { loadOrderDetail, updateOrder } from "@/lib/action/orders";
import { ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type { OrderDetail, WooOrderStatus } from "@/types";

interface EditableOrder {
  id: number;
  number: string;
  status: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  total: number;
  note: string;
  itemsSummary: string;
}

export default function CourierManageView() {
  const router = useRouter();
  const [orderIdInput, setOrderIdInput] = useState("");
  const [order, setOrder] = useState<EditableOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [original, setOriginal] = useState<EditableOrder | null>(null);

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
      const data: OrderDetail = await loadOrderDetail(id);

      if (!data.id) {
        throw new Error("Order could not be loaded.");
      }

      const editable: EditableOrder = {
        id: data.id,
        number: data.number || String(data.id),
        status: data.status || "processing",
        firstName: data.firstName ?? "",
        lastName: data.lastName ?? "",
        email: data.email ?? "",
        phone: data.phone ?? "",
        address: data.address1 || data.address || "",
        city: data.city ?? "",
        state: data.state ?? "",
        postcode: data.postcode ?? "",
        total: Number(data.total) || 0,
        note: data.customerNote ?? "",
        itemsSummary: (data.items ?? [])
          .map((item) => `${item.name} × ${item.quantity}`)
          .join(", "),
      };
      setOrder(editable);
      setOriginal(editable);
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
      await updateOrder(order.id, {
        status: order.status as WooOrderStatus,
        firstName: order.firstName,
        lastName: order.lastName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        city: order.city,
        state: order.state,
        postcode: order.postcode,
        customerNote: order.note,
      });

      if (original) {
        const logs = [];
        if (original.total !== order.total) {
          logs.push(
            recordCourierChange({
              orderId: order.id,
              invoice: order.number,
              type: "cod",
              oldValue: String(original.total),
              newValue: String(order.total),
              note: "COD amount changed from courier manage",
            }),
          );
        }
        if (
          original.city !== order.city ||
          original.state !== order.state ||
          original.address !== order.address
        ) {
          logs.push(
            recordCourierChange({
              orderId: order.id,
              invoice: order.number,
              type: "zone",
              oldValue: `${original.address}, ${original.city}, ${original.state}`,
              newValue: `${order.address}, ${order.city}, ${order.state}`,
              note: "Zone/address changed from courier manage",
            }),
          );
        }
        if (original.note !== order.note) {
          logs.push(
            recordCourierChange({
              orderId: order.id,
              invoice: order.number,
              type: "note",
              oldValue: original.note,
              newValue: order.note,
              note: "Parcel/order note changed",
            }),
          );
        }
        await Promise.all(logs).catch(() => undefined);
        setOriginal(order);
      }

      setSuccess(
        `WooCommerce Order #${order.number} updated. You can now resend it as a new SteadFast parcel if needed.`,
      );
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
      const result = await createSteadfastOrder({
        invoice: `${order.number}-R-${Date.now().toString().slice(-6)}`,
        recipientName:
          `${order.firstName} ${order.lastName}`.trim() || "Customer",
        recipientPhone: order.phone,
        recipientAddress: [order.address, order.city, order.state]
          .filter(Boolean)
          .join(", "),
        codAmount: order.total,
        note: order.note,
      });

      await recordCourierChange({
        orderId: order.id,
        invoice: order.number,
        type: "resend",
        newValue: result.consignmentId,
        note: `Resent with tracking ${result.trackingCode}`,
      }).catch(() => undefined);
      setSuccess(
        `Parcel resent! New Consignment ID: ${result.consignmentId} Â· Tracking: ${result.trackingCode}`,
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
          <Button variant="primary" isPending={loading} onClick={loadOrder}>
            <Search className="h-3.5 w-3.5" />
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
              name="email"
              value={order.email}
              onChange={(value) => setOrder({ ...order, email: value })}
            >
              <Label>Email</Label>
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

            <TextField
              name="state"
              value={order.state}
              onChange={(value) => setOrder({ ...order, state: value })}
            >
              <Label>District / State</Label>
              <Input />
            </TextField>

            <TextField
              name="postcode"
              value={order.postcode}
              onChange={(value) => setOrder({ ...order, postcode: value })}
            >
              <Label>Postcode</Label>
              <Input />
            </TextField>

            <FilterSelect
              label="Order status"
              value={order.status}
              options={ORDER_STATUS_OPTIONS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
              className="w-full"
              onChange={(value) => setOrder({ ...order, status: value })}
            />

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
