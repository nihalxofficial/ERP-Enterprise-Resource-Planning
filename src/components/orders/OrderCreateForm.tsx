"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import type { OrderProductOption, WooOrderStatus } from "@/types";

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10";

const LABEL_CLASS =
  "mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500";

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
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to orders
          </Link>
          <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
            Create order
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Creates a live WooCommerce order with one line item.
          </p>
        </div>
      </div>

      {products.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-700">
          No products were loaded from WooCommerce. Check the store connection
          before creating an order.
        </div>
      )}

      <form
        onSubmit={submit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS} htmlFor="create-first">
              First name
            </label>
            <input
              id="create-first"
              required
              value={form.firstName}
              onChange={(event) => setField("firstName", event.target.value)}
              className={INPUT_CLASS}
              placeholder="Customer first name"
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-last">
              Last name
            </label>
            <input
              id="create-last"
              value={form.lastName}
              onChange={(event) => setField("lastName", event.target.value)}
              className={INPUT_CLASS}
              placeholder="Customer last name"
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-phone">
              Phone
            </label>
            <input
              id="create-phone"
              value={form.phone}
              onChange={(event) => setField("phone", event.target.value)}
              className={INPUT_CLASS}
              placeholder="01XXXXXXXXX"
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-email">
              Email
            </label>
            <input
              id="create-email"
              type="email"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
              className={INPUT_CLASS}
              placeholder="customer@example.com"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS} htmlFor="create-address">
              Address
            </label>
            <input
              id="create-address"
              required
              value={form.address}
              onChange={(event) => setField("address", event.target.value)}
              className={INPUT_CLASS}
              placeholder="Street, area"
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-city">
              City
            </label>
            <input
              id="create-city"
              value={form.city}
              onChange={(event) => setField("city", event.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-state">
              State / zone
            </label>
            <input
              id="create-state"
              value={form.state}
              onChange={(event) => setField("state", event.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-postcode">
              Postcode
            </label>
            <input
              id="create-postcode"
              value={form.postcode}
              onChange={(event) => setField("postcode", event.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS} htmlFor="create-country">
              Country
            </label>
            <input
              id="create-country"
              value={form.country}
              onChange={(event) => setField("country", event.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS} htmlFor="create-product">
                Product
              </label>
              <select
                id="create-product"
                required
                value={form.productId}
                onChange={(event) => setField("productId", event.target.value)}
                className={INPUT_CLASS}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                    {product.price > 0
                      ? ` · ${formatMoney(product.price, currencySymbol)}`
                      : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="create-quantity">
                Quantity
              </label>
              <input
                id="create-quantity"
                type="number"
                min={1}
                value={form.quantity}
                onChange={(event) => setField("quantity", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="create-status">
                Status
              </label>
              <select
                id="create-status"
                value={form.status}
                onChange={(event) => setField("status", event.target.value)}
                className={INPUT_CLASS}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS} htmlFor="create-note">
                Customer note
              </label>
              <textarea
                id="create-note"
                value={form.customerNote}
                onChange={(event) =>
                  setField("customerNote", event.target.value)
                }
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10"
                placeholder="Delivery instruction or note"
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-[11px] font-semibold text-slate-500">
              Estimated product total
            </span>
            <span className="text-sm font-extrabold text-slate-900 tabular-nums">
              {formatMoney(estimatedTotal, currencySymbol)}
            </span>
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Link
            href="/orders"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || products.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? "Creating…" : "Create order"}
          </button>
        </div>
      </form>
    </div>
  );
}
