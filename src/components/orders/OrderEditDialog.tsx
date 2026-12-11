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
  TextField,
} from "@heroui/react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { assignOrder, refundOrder, updateOrder } from "@/lib/action/orders";
import { createSteadfastOrder } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import { BD_STATE_OPTIONS, toBdStateCode } from "@/lib/bd-districts";
import { formatMoney } from "@/lib/format";
import { EDITABLE_ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type { OrderDetail, WooOrderStatus } from "@/types";

interface OrderEditDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  employees?: Array<{ id: string; name: string }>;
  onClose: () => void;
  onUpdated?: (order?: OrderDetail) => void;
}

function buildForm(order: OrderDetail | null) {
  return {
    status: order?.status ?? "pending",
    firstName: order?.firstName ?? "",
    lastName: order?.lastName ?? "",
    email: order?.email ?? "",
    phone: order?.phone ?? "",
    company: order?.company ?? "",
    address: order?.address1 ?? "",
    address2: order?.address2 ?? "",
    city: order?.city ?? "",
    state: toBdStateCode(order?.state ?? ""),
    postcode: order?.postcode ?? "",
    country: "Bangladesh",
    customerNote: order?.customerNote ?? "",
  };
}

export default function OrderEditDialog({
  open,
  order,
  loading,
  employees = [],
  onClose,
  onUpdated,
}: OrderEditDialogProps) {
  const [saved, setSaved] = useState<OrderDetail | null>(order);
  const [form, setForm] = useState(() => buildForm(order));
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [refundAmount, setRefundAmount] = useState(() =>
    order ? String(Math.max(0, order.total - order.refundedTotal)) : "",
  );
  const [refundReason, setRefundReason] = useState("");
  const [refunding, setRefunding] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(buildForm(saved));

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
      const updated = await updateOrder(order.id, {
        ...form,
        status: form.status as WooOrderStatus,
      });
      setSaved(updated);
      setForm(buildForm(updated));
      setRefundAmount(
        String(Math.max(0, updated.total - updated.refundedTotal)),
      );
      toast.success("Saved to WooCommerce.");
      onUpdated?.(updated);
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

  const createBooking = async () => {
    if (!saved) return;

    if (dirty) {
      toast.error("Save to WooCommerce first, then create the booking.");
      return;
    }
    if (saved.status !== "processing") {
      toast.warning("Only processing orders can be booked. Set status to Processing and save first.");
      return;
    }
    if (saved.courier.consignmentId || saved.courier.trackingCode) {
      toast.info(
        `Already booked${saved.courier.consignmentId ? `: ${saved.courier.consignmentId}` : ""}.`,
      );
      return;
    }

    setBooking(true);
    try {
      const address = [
        saved.address1,
        saved.address2,
        saved.city,
        saved.state,
        saved.postcode,
        saved.country,
      ]
        .filter(Boolean)
        .join(", ");

      const result = await createSteadfastOrder({
        invoice: saved.number,
        orderId: saved.id,
        originalInvoice: saved.number,
        recipientName: saved.customerName || "Customer",
        recipientPhone: saved.phone,
        recipientAddress: address,
        codAmount: saved.codCap,
        note: saved.customerNote,
      });

      const next: OrderDetail = {
        ...saved,
        courier: {
          consignmentId: String(result.consignmentId ?? ""),
          trackingCode: result.trackingCode ?? "",
          status: "booked",
        },
      };
      setSaved(next);
      toast.success(
        `Parcel booked. Consignment ${result.consignmentId}${
          result.trackingCode ? ` · ${result.trackingCode}` : ""
        }.`,
      );
      onUpdated?.(next);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Booking failed."));
    } finally {
      setBooking(false);
    }
  };

  const assign = async () => {
    if (!saved) return;
    if (!assigneeId) {
      toast.error("Select an employee to assign.");
      return;
    }
    const employee = employees.find((item) => item.id === assigneeId);
    setAssigning(true);
    try {
      await assignOrder(saved.id, {
        assigneeId,
        assigneeName: employee?.name,
        note: assignNote.trim() || undefined,
      });
      toast.success(`Assigned to ${employee?.name ?? "employee"}.`);
      setAssignNote("");
      onUpdated?.(saved);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Assignment failed."));
    } finally {
      setAssigning(false);
    }
  };

  const submitRefund = async () => {
    if (!order) return;

    const amount = Number(refundAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid refund amount.");
      return;
    }

    setRefunding(true);
    setError("");

    try {
      await refundOrder(order.id, {
        amount,
        reason: refundReason.trim() || undefined,
      });
      toast.success("Refund created through WooCommerce.");
      onUpdated?.();
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Refund could not be created.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setRefunding(false);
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
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Order total
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.total, order.currencySymbol)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      COD amount
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                      {order.codCap === 0
                        ? order.paid
                          ? "Paid"
                          : "No COD"
                        : formatMoney(order.codCap, order.currencySymbol)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Payment
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900">
                      {order.paid ? "Paid" : "Unpaid"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Refunded
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.refundedTotal, order.currencySymbol)}
                    </p>
                  </div>
                </div>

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
                        {EDITABLE_ORDER_STATUS_OPTIONS.map((status) => (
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
                    <p className="text-[10px] leading-4 text-amber-700">
                      Refunds use the WooCommerce refund API. Wallet/gateway
                      orders refund to the gateway; COD orders are recorded
                      only. A full refund lets WooCommerce mark the order
                      refunded.
                    </p>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="secondary"
                        isPending={refunding}
                        onClick={submitRefund}
                      >
                        Create refund
                      </Button>
                    </div>
                  </div>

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
                      name="company"
                      value={form.company}
                      onChange={(value) => setField("company", value)}
                    >
                      <Label>Company (optional)</Label>
                      <Input />
                    </TextField>
                  </div>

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

                  <div className="sm:col-span-2">
                    <TextField
                      name="address2"
                      value={form.address2}
                      onChange={(value) => setField("address2", value)}
                    >
                      <Label>Address line 2 (optional)</Label>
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

                  <div className="sm:col-span-2">
                    <TextField
                      name="customerNote"
                      value={form.customerNote}
                      onChange={(value) => setField("customerNote", value)}
                    >
                      <Label>Customer note</Label>
                      <Input placeholder="Note shown to the customer" />
                    </TextField>
                  </div>
                </div>

                {employees.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Assign employee
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <FilterSelect
                          label="Employee"
                          className="w-full"
                          value={assigneeId}
                          options={[
                            { value: "", label: "Select employee" },
                            ...employees.map((employee) => ({
                              value: employee.id,
                              label: employee.name,
                            })),
                          ]}
                          onChange={setAssigneeId}
                        />
                      </div>
                      <div className="flex-1">
                        <TextField
                          name="assignNote"
                          value={assignNote}
                          onChange={setAssignNote}
                        >
                          <Label>Note</Label>
                          <Input placeholder="e.g. Customer ke call dao" />
                        </TextField>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        isPending={assigning}
                        onClick={assign}
                      >
                        Assign
                      </Button>
                    </div>
                  </div>
                )}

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
              Close
            </Button>
            <Button
              type="button"
              variant="secondary"
              isPending={booking}
              disabled={loading || !saved || dirty}
              onClick={createBooking}
            >
              Create Booking
            </Button>
            <Button
              type="submit"
              form="edit-order-form"
              variant="primary"
              isPending={saving}
              disabled={loading || !order}
            >
              Save to WooCommerce
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
