"use client";

import { useState } from "react";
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
import { Plus, Receipt, Trash2, Wallet } from "lucide-react";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import StatCard from "@/components/ui/StatCard";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { formatMoney } from "@/lib/format";
import type { ExpenseItem, ExpensesData } from "@/types";

interface ExpensesViewProps {
  initialData: ExpensesData;
  currencySymbol: string;
}

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpensesView({
  initialData,
  currencySymbol,
}: ExpensesViewProps) {
  const [data, setData] = useState(initialData);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ExpenseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    date: today(),
    category: "Misc",
    amount: "",
    paymentMethod: "",
    referenceId: "",
    note: "",
    createdBy: "Admin",
  });

  const refresh = async () => {
    const response = await fetch("/api/expenses", { cache: "no-store" });
    if (response.ok) {
      setData((await response.json()) as ExpensesData);
    }
  };

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount) || 0,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Expense could not be created.");
      }

      setOpen(false);
      setForm({
        date: today(),
        category: "Misc",
        amount: "",
        paymentMethod: "",
        referenceId: "",
        note: "",
        createdBy: "Admin",
      });
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Expense could not be created.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/expenses/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Expense could not be deleted.");
      }
      setDeleteTarget(null);
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Expense could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const categories = new Set(data.items.map((item) => item.category)).size;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Expenses
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Business expenses stored in the ERP database.
          </p>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add expense
        </Button>
      </div>

      {error && (
        <div className="soft-card rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          label="Total Expenses"
          value={formatMoney(data.totalAmount, currencySymbol)}
          hint="All recorded expenses"
          iconClassName="bg-rose-50 text-rose-600"
          icon={<Wallet className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Entries"
          value={String(data.items.length)}
          hint="Expense records"
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Receipt className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Categories"
          value={String(categories)}
          hint="Used categories"
          iconClassName="bg-sky-50 text-sky-600"
          icon={<Receipt className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Expense records</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Expense data is stored in PostgreSQL, not WooCommerce/SteadFast.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 text-right font-bold">Amount</th>
                <th className="px-4 py-3 font-bold">Payment</th>
                <th className="px-4 py-3 font-bold">Reference</th>
                <th className="px-4 py-3 font-bold">Note</th>
                <th className="px-4 py-3 font-bold">By</th>
                <th className="px-4 py-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{item.date}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatMoney(item.amount, currencySymbol)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.paymentMethod || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.referenceId || "—"}
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-slate-600">
                    {item.note || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.createdBy || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <Button
                        isIconOnly
                        variant="dangerSoft"
                        aria-label="Delete expense"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No expenses yet. Add the first expense.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal.Backdrop
        isOpen={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) setOpen(false);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[620px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Add expense</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                Saved directly to the ERP database.
              </p>
            </Modal.Header>
            <Modal.Body>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={(value) => setField("date", value)}
                >
                  <Label>Date</Label>
                  <Input />
                </TextField>

                <Select
                  fullWidth
                  aria-label="Expense category"
                  value={form.category}
                  onChange={(value) =>
                    setField("category", String(value ?? "Misc"))
                  }
                >
                  <Label>Category</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {EXPENSE_CATEGORIES.map((category) => (
                        <ListBox.Item
                          key={category}
                          id={category}
                          textValue={category}
                        >
                          {category}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>

                <TextField
                  name="amount"
                  type="number"
                  value={form.amount}
                  onChange={(value) => setField("amount", value)}
                >
                  <Label>Amount</Label>
                  <Input min={0} step="0.01" />
                </TextField>

                <TextField
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={(value) => setField("paymentMethod", value)}
                >
                  <Label>Payment method</Label>
                  <Input placeholder="Cash, bKash, Bank" />
                </TextField>

                <TextField
                  name="referenceId"
                  value={form.referenceId}
                  onChange={(value) => setField("referenceId", value)}
                >
                  <Label>Reference ID</Label>
                  <Input placeholder="Invoice / transaction ID" />
                </TextField>

                <TextField
                  name="createdBy"
                  value={form.createdBy}
                  onChange={(value) => setField("createdBy", value)}
                >
                  <Label>Added by</Label>
                  <Input />
                </TextField>

                <div className="sm:col-span-2">
                  <TextField
                    name="note"
                    value={form.note}
                    onChange={(value) => setField("note", value)}
                  >
                    <Label>Note</Label>
                    <TextArea rows={3} />
                  </TextField>
                </div>
              </div>

              {error && (
                <Card className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                  {error}
                </Card>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                isPending={saving}
                onClick={submit}
                disabled={!form.amount || Number(form.amount) <= 0}
              >
                Save expense
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <DeleteDialog
        open={deleteTarget !== null}
        title="Delete expense?"
        description="This removes the expense from the ERP database."
        confirmLabel="Delete expense"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}