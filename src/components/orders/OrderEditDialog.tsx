"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Card,
Checkbox,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
} from "@heroui/react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { refundOrder, updateOrder } from "@/lib/action/orders";
import { getErrorMessage } from "@/lib/core/errors";
import { BD_STATE_OPTIONS, toBdStateCode } from "@/lib/bd-districts";
import { ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type { OrderDetail, WooOrderStatus } from "@/types";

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
    state: toBdStateCode(order?.state ?? ""),
    postcode: order?.postcode ?? "",
    country: "Bangladesh",
  }));
const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refundAmount, setRefundAmount] = useState(() =>
    order?.total ? String(order.total) : "",
  );
  const [refundReason, setRefundReason] = useState("");
  const [apiRefund, setApiRefund] = useState(true);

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
      const refunding = form.status === "refunded";

      if (refunding) {
        const amount = Number(refundAmount);
        if (!Number.isFinite(amount) || amount <= 0) {
          setError("Enter a valid refund amount.");
          setSaving(false);
          return;
        }

        await refundOrder(order.id, {
          amount,
          reason: refundReason.trim() || undefined,
          apiRefund,
        });
        await updateOrder(order.id, {
          ...form,
          status: undefined,
        });
        toast.success("Refund created through WooCommerce.");
      } else {
        await updateOrder(order.id, {
          ...form,
          status: form.status as WooOrderStatus,
        });
        toast.success("Order updated.");
      }

      onSaved();
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Order could not be updated.",
      );
      setError(message);
      toast.error(message);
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

                  {form.status === "refunded" && (
                    <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3 sm:col-span-2">
                      <p className="text-[11px] font-bold text-amber-800">
                        Refund through WooCommerce
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <TextField
                          isRequired
                          name="refundAmount"
                          value={refundAmount}
                          onChange={setRefundAmount}
                        >
                          <Label>Refund amount</Label>
                          <Input type="number" min={0} step="0.01" />
                        </TextField>
                        <TextField
                          name="refundReason"
                          value={refundReason}
                          onChange={setRefundReason}
                        >
                          <Label>Reason (optional)</Label>
                          <Input placeholder="Customer return / damaged item" />
                        </TextField>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          aria-label="Send refund to payment gateway"
                          isSelected={apiRefund}
                          onChange={setApiRefund}
                        >
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                          </Checkbox.Content>
                        </Checkbox>
                        <span className="text-[11px] text-amber-800">
                          Send refund to the payment gateway
                        </span>
                      </div>
                      <p className="text-[10px] leading-4 text-amber-700">
                        Full refund lets WooCommerce mark the order refunded.
                        Partial refund keeps the current order status.
                      </p>
                    </div>
                  )}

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

                  <FilterSelect
                    label="District / State"
                    className="w-full"
                    value={form.state}
                    options={[...BD_STATE_OPTIONS]}
                    onChange={(value) => setField("state", value)}
                  />

                  <TextField
                    name="postcode"
                    value={form.postcode}
                    onChange={(value) => setField("postcode", value)}
                  >
                    <Label>Postcode</Label>
                    <Input />
                  </TextField>

                  <TextField name="country" value="Bangladesh" isReadOnly>
                    <Label>Country</Label>
                    <Input readOnly />
                  </TextField>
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
