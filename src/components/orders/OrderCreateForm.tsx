"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { ArrowLeft, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import type { OrderProductOption, WooOrderStatus } from "@/types";

const STATUS_OPTIONS: WooOrderStatus[] = [
  "pending",
  "processing",
  "on-hold",
  "completed",
];

function formatMoney(value: number, symbol: string): string {
  return `${symbol}${Math.round(value).toLocaleString("en-US")}`;
}

export default function OrderCreateForm({
  products,
  currencySymbol,
}: {
  products: OrderProductOption[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
    country: "Bangladesh",
    productId: products[0] ? String(products[0].id) : "",
    quantity: "1",
    status: "pending",
    customerNote: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const selectedProduct = products.find(
    (product) => String(product.id) === form.productId,
  );
  const quantity = Math.max(Number(form.quantity) || 1, 1);
  const estimatedTotal = (selectedProduct?.price ?? 0) * quantity;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          postcode: form.postcode,
          country: form.country,
          productId: Number(form.productId),
          quantity,
          status: form.status,
          customerNote: form.customerNote,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be created.");
      }

      router.push("/orders");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be created.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/orders")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to orders
        </Button>
        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
          Create order
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Creates a live WooCommerce order with one line item.
        </p>
      </div>

      {products.length === 0 && (
        <Card className="soft-card rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-[11px] text-amber-700">
          No products were loaded from WooCommerce. Check the store connection
          before creating an order.
        </Card>
      )}

      <form onSubmit={submit}>
        <Card className="soft-card gap-0 rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              isRequired
              name="firstName"
              value={form.firstName}
              onChange={(value) => setField("firstName", value)}
            >
              <Label>First name</Label>
              <Input placeholder="Customer first name" />
            </TextField>

            <TextField
              name="lastName"
              value={form.lastName}
              onChange={(value) => setField("lastName", value)}
            >
              <Label>Last name</Label>
              <Input placeholder="Customer last name" />
            </TextField>

            <TextField
              name="phone"
              value={form.phone}
              onChange={(value) => setField("phone", value)}
            >
              <Label>Phone</Label>
              <Input placeholder="01XXXXXXXXX" />
            </TextField>

            <TextField
              name="email"
              type="email"
              value={form.email}
              onChange={(value) => setField("email", value)}
            >
              <Label>Email</Label>
              <Input placeholder="customer@example.com" />
            </TextField>

            <div className="sm:col-span-2">
              <TextField
                isRequired
                name="address"
                value={form.address}
                onChange={(value) => setField("address", value)}
              >
                <Label>Address</Label>
                <Input placeholder="Street, area" />
              </TextField>
            </div>

            <TextField
              name="city"
              value={form.city}
              onChange={(value) => setField("city", value)}
            >
              <Label>City</Label>
              <Input />
            </TextField>

            <TextField
              name="state"
              value={form.state}
              onChange={(value) => setField("state", value)}
            >
              <Label>State / zone</Label>
              <Input />
            </TextField>

            <TextField
              name="postcode"
              value={form.postcode}
              onChange={(value) => setField("postcode", value)}
            >
              <Label>Postcode</Label>
              <Input />
            </TextField>

            <TextField
              name="country"
              value={form.country}
              onChange={(value) => setField("country", value)}
            >
              <Label>Country</Label>
              <Input />
            </TextField>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Select
                isRequired
                fullWidth
                aria-label="Product"
                name="productId"
                placeholder="Select product"
                value={form.productId}
                onChange={(value) =>
                  setField("productId", String(value ?? ""))
                }
              >
                <Label>Product</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {products.map((product) => (
                      <ListBox.Item
                        key={product.id}
                        id={String(product.id)}
                        textValue={product.name}
                      >
                        {product.name}
                        {product.price > 0
                          ? ` · ${formatMoney(product.price, currencySymbol)}`
                          : ""}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            </div>

            <TextField
              name="quantity"
              type="number"
              value={form.quantity}
              onChange={(value) => setField("quantity", value)}
            >
              <Label>Quantity</Label>
              <Input min={1} />
            </TextField>

            <Select
              fullWidth
              aria-label="Order status"
              name="status"
              placeholder="Select status"
              value={form.status}
              onChange={(value) => setField("status", String(value ?? "pending"))}
            >
              <Label>Status</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {STATUS_OPTIONS.map((status) => (
                    <ListBox.Item
                      key={status}
                      id={status}
                      textValue={status}
                    >
                      {status}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <div className="sm:col-span-2">
              <TextField
                name="customerNote"
                value={form.customerNote}
                onChange={(value) => setField("customerNote", value)}
              >
                <Label>Customer note</Label>
                <TextArea rows={3} placeholder="Delivery instruction or note" />
              </TextField>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-[11px] font-semibold text-slate-500">
              Estimated product total
            </span>
            <span className="text-sm font-extrabold text-slate-900 tabular-nums">
              {formatMoney(estimatedTotal, currencySymbol)}
            </span>
          </div>

          {error && (
            <Card className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
              {error}
            </Card>
          )}

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button
              variant="tertiary"
              onClick={() => router.push("/orders")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isPending={saving}
              disabled={products.length === 0}
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? "Creating…" : "Create order"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
