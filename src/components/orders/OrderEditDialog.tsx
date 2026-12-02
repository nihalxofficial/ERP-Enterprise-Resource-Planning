"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Modal from "./Modal";
import type { OrderDetail, WooOrderStatus } from "@/types";

const STATUS_OPTIONS: WooOrderStatus[] = [
  "pending",
  "processing",
  "on-hold",
  "completed",
  "cancelled",
  "refunded",
  "failed",
];

const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10";

const LABEL_CLASS =
  "mb-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500";

interface OrderEditDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function OrderEditDialog({
  open,
  order,
  loading,
  onClose,
  onSaved,
}: OrderEditDialogProps) {
  const [form, setForm] = useState(() => ({
    status: order?.status ?? "pending",
    firstName: order?.firstName ?? "",
    lastName: order?.lastName ?? "",
    email: order?.email ?? "",
    phone: order?.phone ?? "",
    address: order?.address1 ?? "",
    city: order?.city ?? "",
    state: order?.state ?? "",
    postcode: order?.postcode ?? "",
    country: order?.country ?? "",
    customerNote: order?.customerNote ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    if (!order) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be updated.");
      }

      onSaved();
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

  return (
    <Modal
      open={open}
      title={order ? `Edit order #${order.number}` : "Edit order"}
      description="Update status and customer details through WooCommerce."
      onClose={onClose}
    >
      {loading || !order ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading order…</p>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-status">
                Status
              </label>
              <select
                id="edit-status"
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
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-phone">
                Phone
              </label>
              <input
                id="edit-phone"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className={INPUT_CLASS}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-first">
                First name
              </label>
              <input
                id="edit-first"
                value={form.firstName}
                onChange={(event) => setField("firstName", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-last">
                Last name
              </label>
              <input
                id="edit-last"
                value={form.lastName}
                onChange={(event) => setField("lastName", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS} htmlFor="edit-email">
                Email
              </label>
              <input
                id="edit-email"
                type="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS} htmlFor="edit-address">
                Address
              </label>
              <input
                id="edit-address"
                value={form.address}
                onChange={(event) => setField("address", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-city">
                City
              </label>
              <input
                id="edit-city"
                value={form.city}
                onChange={(event) => setField("city", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-state">
                State / zone
              </label>
              <input
                id="edit-state"
                value={form.state}
                onChange={(event) => setField("state", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-postcode">
                Postcode
              </label>
              <input
                id="edit-postcode"
                value={form.postcode}
                onChange={(event) => setField("postcode", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="edit-country">
                Country
              </label>
              <input
                id="edit-country"
                value={form.country}
                onChange={(event) => setField("country", event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS} htmlFor="edit-note">
                Customer note
              </label>
              <textarea
                id="edit-note"
                value={form.customerNote}
                onChange={(event) =>
                  setField("customerNote", event.target.value)
                }
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
