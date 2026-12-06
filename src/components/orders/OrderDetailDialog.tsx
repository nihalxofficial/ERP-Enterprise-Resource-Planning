"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Card,
  Checkbox,
  Chip,
  Label,
  Modal,
  TextArea,
  TextField,
} from "@heroui/react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { createOrderNote } from "@/lib/action/orders";
import {
  createOrderAssignment,
  deleteOrderAssignment,
  loadAssignableUsers,
  loadOrderOperations,
  updateOrderAssignment,
} from "@/lib/action/operations";
import type {
  OrderActivity,
  OrderAssignment,
  OrderDetail,
  UserRole,
} from "@/types";

type ChipColor = "default" | "accent" | "success" | "warning" | "danger";

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function statusColor(status: string): ChipColor {
  if (status === "completed") {
    return "success";
  }
  if (status === "processing") {
    return "accent";
  }
  if (status === "pending" || status === "on-hold") {
    return "warning";
  }
  if (["cancelled", "refunded", "failed"].includes(status)) {
    return "danger";
  }
  return "default";
}

interface OrderDetailDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function OrderDetailDialog({
  open,
  order,
  loading,
  onClose,
  onUpdated,
}: OrderDetailDialogProps) {
  const [note, setNote] = useState("");
  const [customerNote, setCustomerNote] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [assignments, setAssignments] = useState<OrderAssignment[]>([]);
  const [activity, setActivity] = useState<OrderActivity[]>([]);
  const [employees, setEmployees] = useState<
    Array<{ id: string; name: string; role: UserRole }>
  >([]);
  const [assigneeId, setAssigneeId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const reloadOps = async (orderId: number) => {
    const data = await loadOrderOperations(orderId);
    setAssignments(data.assignments);
    setActivity(data.activity);
  };

  useEffect(() => {
    if (!open || !order) return;
    let active = true;
    Promise.all([loadOrderOperations(order.id), loadAssignableUsers()])
      .then(([data, users]) => {
        if (!active) return;
        setAssignments(data.assignments);
        setActivity(data.activity);
        setEmployees(users);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, order?.id]);

  const addAssignment = async () => {
    if (!order || !assigneeId) return;
    setAssigning(true);
    try {
      const employee = employees.find((item) => item.id === assigneeId);
      await createOrderAssignment({
        orderId: order.id,
        assigneeId,
        assigneeName: employee?.name,
      });
      setAssigneeId("");
      await reloadOps(order.id);
      toast.success("Order assigned.");
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Assignment failed.",
      );
    } finally {
      setAssigning(false);
    }
  };

  const completeAssignment = async (assignment: OrderAssignment) => {
    if (!order) return;
    try {
      await updateOrderAssignment({
        orderId: order.id,
        assignmentId: assignment.id,
        status: "completed",
      });
      await reloadOps(order.id);
      toast.success("Assignment completed.");
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Assignment could not be updated.",
      );
    }
  };

  const removeAssignment = async (assignment: OrderAssignment) => {
    if (!order) return;
    try {
      await deleteOrderAssignment({
        orderId: order.id,
        assignmentId: assignment.id,
      });
      await reloadOps(order.id);
      toast.success("Assignment removed.");
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Assignment could not be removed.",
      );
    }
  };

  const addNote = async (event: FormEvent) => {
    event.preventDefault();

    if (!order || !note.trim()) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await createOrderNote(order.id, { note: note.trim(), customerNote });
      setNote("");
      setCustomerNote(false);
      toast.success("Note added.");
      onUpdated();
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Note could not be added.";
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
        <Modal.Dialog className="sm:max-w-[720px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {order ? `Order #${order.number}` : "Order details"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {order ? order.dateLabel : "Reading order from WooCommerce."}
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !order ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading order…
              </p>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </p>
                    <div className="mt-1">
                      <Chip
                        color={statusColor(order.status)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>
                          {order.status.replace(/-/g, " ")}
                        </Chip.Label>
                      </Chip>
                    </div>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Total
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.total, order.currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Shipping
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.shippingTotal, order.currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Discount
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.discountTotal, order.currencySymbol)}
                    </p>
                  </Card>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Customer
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {order.customerName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {order.email || "—"}
                    </p>
                    <p className="text-xs text-slate-500">{order.phone || "—"}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {order.address}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Payment
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {order.paymentMethod}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Subtotal{" "}
                      {formatMoney(order.subtotal, order.currencySymbol)}
                    </p>
                    {order.customerNote && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-600">
                        {order.customerNote}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Items
                  </h3>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full min-w-[420px] text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                          <th className="px-3 py-2 font-bold">Product</th>
                          <th className="px-3 py-2 text-right font-bold">Qty</th>
                          <th className="px-3 py-2 text-right font-bold">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {order.items.map((item, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 text-xs text-slate-700">
                              {item.name}
                            </td>
                            <td className="px-3 py-2 text-right text-xs text-slate-600 tabular-nums">
                              {item.quantity}
                            </td>
                            <td className="px-3 py-2 text-right text-xs font-semibold text-slate-900 tabular-nums">
                              {formatMoney(item.total, order.currencySymbol)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Notes
                  </h3>
                  <div className="space-y-2">
                    {order.notes.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-white p-3"
                      >
                        <p className="text-[10px] text-slate-400">
                          {item.dateLabel}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {item.note}
                        </p>
                        {item.customerNote && (
                          <Chip
                            className="mt-1"
                            color="accent"
                            size="sm"
                            variant="soft"
                          >
                            <Chip.Label>Customer note</Chip.Label>
                          </Chip>
                        )}
                      </div>
                    ))}
                    {order.notes.length === 0 && (
                      <p className="text-xs text-slate-500">No notes yet.</p>
                    )}
                  </div>

                  <form id="add-note-form" className="mt-3 space-y-2" onSubmit={addNote}>
                    <TextField
                      name="note"
                      value={note}
                      onChange={setNote}
                    >
                      <Label>Add a note</Label>
                      <TextArea rows={2} placeholder="Add an internal note…" />
                    </TextField>
                    <div className="flex items-center justify-between gap-3">
                      <Checkbox
                        aria-label="Send to customer"
                        name="customerNote"
                        isSelected={customerNote}
                        onChange={setCustomerNote}
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          Send to customer
                        </Checkbox.Content>
                      </Checkbox>
                      <Button
                        type="submit"
                        form="add-note-form"
                        variant="secondary"
                        size="sm"
                        isPending={saving}
                        disabled={!note.trim()}
                      >
                        Add note
                      </Button>
                    </div>
                    {error && (
                      <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                        {error}
                      </Card>
                    )}
                  </form>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Assignment
                    </h3>
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="flex gap-2">
                        <FilterSelect
                          hideLabel
                          label="Assign to"
                          className="min-w-0 flex-1"
                          value={assigneeId}
                          options={employees.map((employee) => ({
                            value: employee.id,
                            label: employee.name,
                          }))}
                          onChange={setAssigneeId}
                        />
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={!assigneeId}
                          isPending={assigning}
                          onClick={addAssignment}
                        >
                          Assign
                        </Button>
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                        <table className="w-full min-w-[420px] text-left text-[10px]">
                          <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-2.5 py-2 font-bold">Employee</th>
                              <th className="px-2.5 py-2 font-bold">Role</th>
                              <th className="px-2.5 py-2 font-bold">Status</th>
                              <th className="px-2.5 py-2 text-right font-bold">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {assignments.map((assignment) => {
                              const employee = employees.find(
                                (item) => item.id === assignment.assigneeId,
                              );
                              return (
                                <tr key={assignment.id}>
                                  <td className="px-2.5 py-2 font-semibold text-slate-800">
                                    {assignment.assigneeName ||
                                      employee?.name ||
                                      "Unknown employee"}
                                  </td>
                                  <td className="px-2.5 py-2 capitalize text-slate-500">
                                    {employee?.role || "—"}
                                  </td>
                                  <td className="px-2.5 py-2">
                                    <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[8px] font-bold uppercase text-indigo-700">
                                      {assignment.status}
                                    </span>
                                  </td>
                                  <td className="px-2.5 py-2">
                                    <div className="flex justify-end gap-1">
                                      {assignment.status !== "completed" && (
                                        <Button
                                          size="sm"
                                          variant="tertiary"
                                          onClick={() =>
                                            completeAssignment(assignment)
                                          }
                                        >
                                          Complete
                                        </Button>
                                      )}
                                      <Button
                                        size="sm"
                                        variant="dangerSoft"
                                        onClick={() =>
                                          removeAssignment(assignment)
                                        }
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      {assignments.length === 0 && (
                        <p className="text-[10px] text-slate-400">
                          No employee assigned.
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Activity history
                    </h3>
                    <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      {activity.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-lg border border-slate-200 bg-white p-2.5"
                        >
                          <p className="text-[10px] font-semibold text-slate-700">
                            {entry.action.replace(/_/g, " ")}
                          </p>
                          {entry.detail && (
                            <p className="mt-0.5 text-[10px] text-slate-500">
                              {entry.detail}
                            </p>
                          )}
                          <p className="mt-1 text-[9px] text-slate-400">
                            {entry.actorName || "System"} ·{" "}
                            {new Date(entry.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                      {activity.length === 0 && (
                        <p className="text-[10px] text-slate-400">
                          No activity yet.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
