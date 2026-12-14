"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, Modal, TextArea, TextField } from "@heroui/react";
import {
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldAlert,
  ShoppingBag,
  StickyNote,
  Trash2,
  User,
  UserPlus,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import Button from "@/components/ui/Button";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import FilterSelect from "@/components/ui/FilterSelect";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import {
  createCustomerNote,
  deleteCustomerNote,
} from "@/lib/action/operations";
import { assignCustomer } from "@/lib/action/customers";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";
import type {
  CustomerDetail,
  CustomerNote,
  CustomerOrderSummary,
} from "@/types";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusColor(
  status: string,
): "success" | "warning" | "danger" | "accent" | "default" {
  if (status === "completed") return "success";
  if (status === "processing") return "accent";
  if (status === "pending" || status === "on-hold") return "warning";
  if (status === "cancelled" || status === "failed" || status === "refunded") {
    return "danger";
  }
  return "default";
}

function OrderHistoryTable({
  orders,
  currencySymbol,
  emptyText,
  onOpenOrder,
}: {
  orders: CustomerOrderSummary[];
  currencySymbol: string;
  emptyText: string;
  onOpenOrder: (id: number) => void;
}) {
  if (orders.length === 0) {
    return (
      <p className="px-5 py-8 text-center text-xs text-slate-500">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead>
          <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
            <th className="px-4 py-3 font-bold">Order</th>
            <th className="px-4 py-3 font-bold">Date</th>
            <th className="px-4 py-3 font-bold">Status</th>
            <th className="px-4 py-3 text-right font-bold">Items</th>
            <th className="px-4 py-3 font-bold">Payment</th>
            <th className="px-4 py-3 text-right font-bold">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => (
            <tr
              key={order.id}
              className="cursor-pointer hover:bg-slate-50"
              onClick={() => onOpenOrder(order.id)}
            >
              <td className="px-4 py-3 text-xs font-semibold text-indigo-600">
                #{order.number}
              </td>
              <td className="px-4 py-3 text-[11px] text-slate-500">
                {formatDate(order.dateCreated)}
              </td>
              <td className="px-4 py-3">
                <Chip color={statusColor(order.status)} size="sm" variant="soft">
                  <Chip.Label>{order.status}</Chip.Label>
                </Chip>
              </td>
              <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                {order.itemsCount}
              </td>
              <td className="px-4 py-3 text-[11px] text-slate-500">
                {order.paymentMethod}
              </td>
              <td className="px-4 py-3 text-right text-xs font-semibold text-slate-800 tabular-nums">
                {formatMoney(order.total, currencySymbol)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CustomerDetailView({
  detail,
  initialNotes,
  customerKey,
  employees = [],
}: {
  detail: CustomerDetail;
  initialNotes: CustomerNote[];
  customerKey: string;
  employees?: Array<{ id: string; name: string; permitted?: boolean }>;
}) {
  const router = useRouter();
  const { can } = usePermissions();
  const canEdit = can("orders.edit");
  const { customer, orders, cancelledOrders, fraudScore, currencySymbol, insights } =
    detail;

  const statusSegments = [
    { name: "Completed", value: insights.statusCounts.completed, color: "#10b981" },
    { name: "Processing", value: insights.statusCounts.processing, color: "#6366f1" },
    { name: "Pending", value: insights.statusCounts.pending, color: "#f59e0b" },
    { name: "Cancelled", value: insights.statusCounts.cancelled, color: "#f43f5e" },
    { name: "Other", value: insights.statusCounts.other, color: "#94a3b8" },
  ].filter((segment) => segment.value > 0);
  const [notes, setNotes] = useState(initialNotes);
  const [note, setNote] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);

  const submitAssign = async () => {
    if (!assigneeId) {
      toast.error("Select an employee.");
      return;
    }
    const employee = employees.find((item) => item.id === assigneeId);
    if (employee?.permitted === false) {
      toast.error("This employee has no access to the selected store.");
      return;
    }
    setAssigning(true);
    try {
      await assignCustomer({
        customerKey,
        customerName: customer.name,
        assigneeId,
        assigneeName: employee?.name,
        note: assignNote.trim() || undefined,
      });
      toast.success(`Assigned to ${employee?.name ?? "employee"}.`);
      setAssignOpen(false);
      setAssignNote("");
      router.refresh();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Assignment failed."));
    } finally {
      setAssigning(false);
    }
  };

  const addNote = async () => {
    if (!note.trim()) return;
    setNoteSaving(true);
    try {
      const saved = (await createCustomerNote({
        customerKey,
        note: note.trim(),
        phone: customer.phone,
      })) as CustomerNote;
      setNotes((current) => [saved, ...current]);
      setNote("");
      toast.success("Customer note added.");
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, "Note could not be added."),
      );
    } finally {
      setNoteSaving(false);
    }
  };

  const removeNote = async (noteId: number) => {
    try {
      await deleteCustomerNote({ customerKey, noteId });
      setNotes((current) => current.filter((item) => item.id !== noteId));
      toast.success("Customer note deleted.");
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, "Note could not be deleted."),
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          href="/customers"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to customers
        </Button>
      </div>

      {/* Customer Info */}
      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {customer.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {customer.phone || "No phone"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {customer.email || "No email"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {customer.address || customer.city || "No address"}
                </span>
              </div>
            </div>
          </div>

          {fraudScore && (
            <Card className="rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 shadow-none">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                SteadFast Courier Record
                <FormulaHint
                  label="SteadFast Courier Record"
                  formula="Live delivery & cancellation ratio across SteadFast merchants for this phone number."
                />
              </div>
              <p className="mt-1 text-xs text-slate-700">
                Delivery:{" "}
                <strong>
                  {fraudScore.deliveryRatio !== null
                    ? `${fraudScore.deliveryRatio}%`
                    : "—"}
                </strong>{" "}
                · Cancel:{" "}
                <strong className="text-rose-600">
                  {fraudScore.cancellationRatio !== null
                    ? `${fraudScore.cancellationRatio}%`
                    : "—"}
                </strong>{" "}
                · Reports: <strong>{fraudScore.totalReports}</strong>
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          label="Total Orders"
          value={customer.ordersCount.toLocaleString("en-US")}
          hint="All WooCommerce orders"
          formula="Total WooCommerce orders placed by this customer."
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<ShoppingBag className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Total Spent"
          value={formatMoney(customer.totalSpent, currencySymbol)}
          hint="Excludes cancelled orders"
          formula="Sum of non-cancelled WooCommerce order totals."
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<Wallet className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Cancelled Orders"
          value={customer.cancelledCount.toLocaleString("en-US")}
          hint="WooCommerce cancel history"
          formula="Count of WooCommerce orders with status cancelled."
          iconClassName="bg-rose-50 text-rose-600"
          icon={<XCircle className="h-[18px] w-[18px]" />}
        />
      </div>

      {/* Insights */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Avg Order Value"
          value={formatMoney(insights.averageOrderValue, currencySymbol)}
          hint="Non-cancelled orders"
          formula="Total spent ÷ non-cancelled orders."
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Wallet className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="First Order"
          value={
            insights.firstOrderDate
              ? new Date(insights.firstOrderDate).toLocaleDateString()
              : "—"
          }
          hint="Lifetime start"
          formula="Earliest order date."
          iconClassName="bg-sky-50 text-sky-600"
          icon={<ShoppingBag className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Last Order"
          value={
            insights.lastOrderDate
              ? new Date(insights.lastOrderDate).toLocaleDateString()
              : "—"
          }
          hint={
            insights.daysSinceLastOrder !== null
              ? `${insights.daysSinceLastOrder} days ago`
              : "No orders"
          }
          formula="Most recent order date."
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<StickyNote className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Refunded"
          value={formatMoney(insights.refundedTotal, currencySymbol)}
          hint="Total refunds"
          formula="Sum of order refunds."
          iconClassName="bg-rose-50 text-rose-600"
          icon={<XCircle className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            <UserPlus className="h-3.5 w-3.5 text-slate-400" />
            Assigned to
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {insights.assignedEmployee?.name || "Unassigned"}
          </p>
          {canEdit && (
            <div className="mt-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAssigneeId(insights.assignedEmployee?.id ?? "");
                  setAssignNote("");
                  setAssignOpen(true);
                }}
              >
                <UserPlus />
                Assign
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Payment mix
          </h2>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">COD orders</span>
              <span className="font-semibold text-slate-800">
                {insights.codCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Prepaid / other</span>
              <span className="font-semibold text-slate-800">
                {insights.prepaidCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Preferred method</span>
              <span className="font-semibold text-slate-800">
                {insights.preferredPaymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Buyer</span>
              <span className="font-semibold text-slate-800">
                {insights.repeat ? "Repeat" : "First-time"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Order status
          </h2>
          {statusSegments.length > 0 ? (
            <div className="mt-2 flex items-center gap-3">
              <div className="h-28 w-28 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusSegments}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={32}
                      outerRadius={48}
                      paddingAngle={3}
                      cornerRadius={5}
                      stroke="none"
                    >
                      {statusSegments.map((segment) => (
                        <Cell key={segment.name} fill={segment.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                        fontSize: 11,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="min-w-0 space-y-1 text-[11px]">
                {statusSegments.map((segment) => (
                  <div key={segment.name} className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    <span className="text-slate-600">{segment.name}</span>
                    <span className="ml-auto font-semibold text-slate-900">
                      {segment.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-slate-400">No orders yet.</p>
          )}
        </div>
      </div>

      {insights.topProducts.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Top products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-bold">Product</th>
                  <th className="px-4 py-2 text-right font-bold">Qty</th>
                  <th className="px-4 py-2 text-right font-bold">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {insights.topProducts.map((product) => (
                  <tr key={product.name}>
                    <td className="px-4 py-2 text-xs text-slate-700">
                      {product.name}
                    </td>
                    <td className="px-4 py-2 text-right text-xs tabular-nums text-slate-600">
                      {product.quantity}
                    </td>
                    <td className="px-4 py-2 text-right text-xs tabular-nums text-slate-900">
                      {formatMoney(product.revenue, currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Previous Order History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">
            Previous Order History
          </h2>
          <Chip size="sm" variant="soft">
            <Chip.Label>{orders.length} orders</Chip.Label>
          </Chip>
        </div>
        <OrderHistoryTable
          orders={orders}
          currencySymbol={currencySymbol}
          emptyText="No orders found for this customer."
          onOpenOrder={(id) => router.push(`/orders?q=${id}`)}
        />
      </div>

      {/* Cancel History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Cancel History</h2>
          <Chip size="sm" color="danger" variant="soft">
            <Chip.Label>{cancelledOrders.length} cancelled</Chip.Label>
          </Chip>
        </div>
        <OrderHistoryTable
          orders={cancelledOrders}
          currencySymbol={currencySymbol}
          emptyText="No cancelled orders for this customer."
          onOpenOrder={(id) => router.push(`/orders?q=${id}`)}
        />
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
        <div className="flex items-center gap-2">
          <StickyNote className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Internal notes</h2>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Staff-only notes. Never shown to the customer.
        </p>

        <div className="mt-4 space-y-2">
          {canEdit && (
            <>
              <TextField name="customerNote" value={note} onChange={setNote}>
                <Label>Add a note</Label>
                <TextArea
                  rows={2}
                  placeholder="Customer preference, risk note, follow-up…"
                />
              </TextField>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="successSoft"
                  disabled={!note.trim()}
                  isPending={noteSaving}
                  onClick={addNote}
                >
                  <Plus />
                  Add note
                </Button>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 space-y-2">
          {notes.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {item.note}
                  </p>
                  <p className="mt-1 text-[9px] text-slate-400">
                    {item.createdBy || "Staff"} ·{" "}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                {canEdit && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="dangerSoft"
                    aria-label="Delete note"
                    onClick={() => removeNote(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
          {notes.length === 0 && (
            <p className="text-[11px] text-slate-400">No internal notes yet.</p>
          )}
        </div>
      </div>

      <Modal.Backdrop
        isOpen={assignOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setAssignOpen(false);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[460px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Assign customer</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <div className="space-y-3">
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
                <TextField
                  name="assignNote"
                  value={assignNote}
                  onChange={setAssignNote}
                >
                  <Label>Note</Label>
                  <Input placeholder="Note for the employee" />
                </TextField>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onClick={() => setAssignOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                isPending={assigning}
                onClick={submitAssign}
              >
                <UserPlus />
                Assign
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}
