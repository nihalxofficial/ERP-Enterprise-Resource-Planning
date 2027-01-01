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
import { Save, Truck } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { assignOrder, updateOrder } from "@/lib/action/orders";
import { createSteadfastOrderOutcome } from "@/lib/action/courier";
import { checkRecentDuplicateOrders } from "@/lib/action/courier-duplicates";
import DuplicatePurchaseDialog from "@/components/courier/DuplicatePurchaseDialog";
import { useDuplicatePurchaseGuard } from "@/components/courier/useDuplicatePurchaseGuard";
import { getErrorMessage } from "@/lib/core/errors";
import { BD_STATE_OPTIONS, toBdStateCode } from "@/lib/bd-districts";
import { formatMoney } from "@/lib/format";
import { EDITABLE_ORDER_STATUS_OPTIONS } from "@/lib/order-status";
import type {
  DuplicatePurchaseCheck,
  OrderDetail,
  WooOrderStatus,
} from "@/types";

interface OrderEditDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  employees?: Array<{ id: string; name: string; permitted?: boolean }>;
  onClose: () => void;
  onUpdated?: (order?: OrderDetail) => void;
}

function buildForm(order: OrderDetail | null) {
  return {
    status: order?.status ?? "pending",
    name:
      order?.customerName ||
      [order?.firstName, order?.lastName].filter(Boolean).join(" "),
    phone: order?.phone ?? "",
    address: order?.address1 ?? "",
    state: toBdStateCode(order?.state ?? ""),
    invoice: order?.invoice ?? order?.number ?? "",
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
  const {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  } = useDuplicatePurchaseGuard();
  const [assigneeId, setAssigneeId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [invoiceError, setInvoiceError] = useState("");
  const [codAmount, setCodAmount] = useState(() =>
    order ? String(order.codCap) : "",
  );

  const parsedCod = Number(codAmount);
  const dirty =
    JSON.stringify(form) !== JSON.stringify(buildForm(saved)) ||
    (saved !== null &&
      Number.isFinite(parsedCod) &&
      parsedCod !== saved.codCap);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "invoice") setInvoiceError("");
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
        ...(Number.isFinite(parsedCod) && parsedCod >= 0
          ? { codAmount: parsedCod }
          : {}),
        status: form.status as WooOrderStatus,
      });
      setSaved(updated);
      setForm(buildForm(updated));
      setCodAmount(String(updated.codCap));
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
    setInvoiceError("");
    setError("");
    try {
      let duplicate: DuplicatePurchaseCheck | undefined;
      try {
        const checks = await checkRecentDuplicateOrders([saved.id]);
        duplicate = checks.find((check) => check.requiresConfirmation);
      } catch {
        // Pre-check failure must not block the existing booking flow.
      }
      if (duplicate) {
        const confirmed = await askDuplicateConfirmation(duplicate);
        if (!confirmed) return;
      }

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

      const outcome = await createSteadfastOrderOutcome({
        invoice: form.invoice.trim() || saved.invoice || saved.number,
        orderId: saved.id,
        originalInvoice: saved.invoice || saved.number,
        recipientName: saved.customerName || "Customer",
        recipientPhone: saved.phone,
        recipientAddress: address,
        codAmount: Number.isFinite(Number(codAmount))
          ? Number(codAmount)
          : saved.codCap,
        note: saved.customerNote,
      });

      if (outcome.status === "error") {
        if (outcome.field === "invoice") {
          setInvoiceError(outcome.message);
        }
        setError(outcome.message);
        toast.error(outcome.message);
        return;
      }

      const result = outcome.result;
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
    if (employee?.permitted === false) {
      toast.error("This employee has no access to the selected store.");
      return;
    }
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

  return (
    <>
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
            {order && (order.items.length > 0 || order.productName) && (
              <p className="mt-1 text-xs font-semibold text-indigo-700">
                {order.items.length > 0
                  ? order.items
                      .map((item) => {
                        const label = item.size
                          ? `${item.name} (${item.size})`
                          : item.name;
                        return item.quantity > 1
                          ? `${label} × ${item.quantity}`
                          : label;
                      })
                      .join(", ")
                  : order.productName}
              </p>
            )}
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
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Order total
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900 tabular-nums">
                      {formatMoney(order.total, order.currencySymbol)}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      COD amount
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900 tabular-nums">
                      {order.codCap === 0
                        ? order.paid
                          ? "Paid"
                          : "No COD"
                        : formatMoney(order.codCap, order.currencySymbol)}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Size
                    </p>
                    <p
                      className="mt-1 truncate text-sm font-semibold text-slate-900"
                      title={order.size || undefined}
                    >
                      {order.size || "—"}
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

                  <TextField
                    name="codAmount"
                    value={codAmount}
                    onChange={setCodAmount}
                  >
                    <Label>COD amount</Label>
                    <Input type="number" min={0} step="0.01" />
                  </TextField>

                  <TextField
                    name="name"
                    value={form.name}
                    onChange={(value) => setField("name", value)}
                  >
                    <Label>Name</Label>
                    <Input />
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
                    name="address"
                    value={form.address}
                    onChange={(value) => setField("address", value)}
                  >
                    <Label>Address</Label>
                    <Input />
                  </TextField>

                  <FilterSelect
                    label="District / State"
                    className="w-full"
                    value={form.state}
                    options={[...BD_STATE_OPTIONS]}
                    onChange={(value) => setField("state", value)}
                  />

                  <div className="sm:col-span-2">
                    <TextField
                      name="invoice"
                      isInvalid={Boolean(invoiceError)}
                      value={form.invoice}
                      onChange={(value) => setField("invoice", value)}
                    >
                      <Label>Invoice</Label>
                      <Input placeholder="Custom invoice" />
                    </TextField>
                    {invoiceError && (
                      <p className="mt-1 text-[11px] font-medium leading-4 text-rose-600">
                        {invoiceError}
                      </p>
                    )}
                  </div>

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
                              label:
                                employee.permitted === false
                                  ? `${employee.name} — not permitted`
                                  : employee.name,
                              disabled: employee.permitted === false,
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
            <Button
              type="submit"
              form="edit-order-form"
              variant="primary"
              isPending={saving}
              disabled={loading || !order}
            >
              <Save />
              Save to WooCommerce
            </Button>
            <Button
              type="button"
              variant="courier"
              isPending={booking}
              disabled={loading || !saved || dirty}
              onClick={createBooking}
            >
              <Truck />
              Send to Courier
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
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
    </>
  );
}
