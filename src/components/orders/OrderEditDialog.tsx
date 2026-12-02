"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Card,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import Button from "@/components/ui/Button";
import { ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type { OrderDetail } from "@/types";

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
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[640px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {order ? `Edit order #${order.number}` : "Edit order"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              Update status and customer details through WooCommerce.
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !order ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading order…
              </p>
            ) : (
              <form id="edit-order-form" className="space-y-4" onSubmit={submit}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    aria-label="Order status"
                    name="status"
                    placeholder="Select status"
                    value={form.status}
                    onChange={(value) =>
                      setField("status", String(value ?? "pending"))
                    }
                  >
                    <Label>Status</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {ORDER_STATUS_OPTIONS.map((status) => (
                          <ListBox.Item
                            key={status.value}
                            id={status.value}
                            textValue={status.label}
                          >
                            {status.label}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  <TextField
                    name="phone"
                    value={form.phone}
                    onChange={(value) => setField("phone", value)}
                  >
                    <Label>Phone</Label>
                    <Input placeholder="01XXXXXXXXX" />
                  </TextField>

                  <TextField
                    name="firstName"
                    value={form.firstName}
                    onChange={(value) => setField("firstName", value)}
                  >
                    <Label>First name</Label>
                    <Input />
                  </TextField>

                  <TextField
                    name="lastName"
                    value={form.lastName}
                    onChange={(value) => setField("lastName", value)}
                  >
                    <Label>Last name</Label>
                    <Input />
                  </TextField>

                  <div className="sm:col-span-2">
                    <TextField
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={(value) => setField("email", value)}
                    >
                      <Label>Email</Label>
                      <Input />
                    </TextField>
                  </div>

                  <div className="sm:col-span-2">
                    <TextField
                      name="address"
                      value={form.address}
                      onChange={(value) => setField("address", value)}
                    >
                      <Label>Address</Label>
                      <Input />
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

                  <div className="sm:col-span-2">
                    <TextField
                      name="customerNote"
                      value={form.customerNote}
                      onChange={(value) => setField("customerNote", value)}
                    >
                      <Label>Customer note</Label>
                      <TextArea rows={3} />
                    </TextField>
                  </div>
                </div>

                {error && (
                  <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                    {error}
                  </Card>
                )}
              </form>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="edit-order-form"
              variant="primary"
              isPending={saving}
              disabled={loading || !order}
            >
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
