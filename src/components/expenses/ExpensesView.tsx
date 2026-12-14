"use client";

import { useState } from "react";
import {
  Calendar,
  Card,
  DateField,
  DatePicker,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { parseDate, type DateValue } from "@internationalized/date";
import { Plus, Receipt, Save, Trash2, Wallet } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportExpensesCsv } from "@/lib/action/exports";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import DeleteDialog from "@/components/ui/DeleteDialog";
import StatCard from "@/components/ui/StatCard";
import TablePagination from "@/components/ui/TablePagination";
import { createExpense, createExpenseCategory, deleteExpense } from "@/lib/action/expenses";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";
import type { ExpenseCategory, ExpenseItem, ExpensesData } from "@/types";

interface ExpensesViewProps {
  initialData: ExpensesData;
  currencySymbol: string;
  categories: ExpenseCategory[];
}

function today() {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const CUSTOM_CATEGORY = "New category";

function blankForm() {
  return {
    date: today(),
    category: "Misc",
    amount: "",
    paymentMethod: "",
    referenceId: "",
    note: "",
    createdBy: "Admin",
  };
}

export default function ExpensesView({
  initialData,
  currencySymbol,
  categories: initialCategories,
}: ExpensesViewProps) {
  const [data, setData] = useState(initialData);
  const [categoryOptions, setCategoryOptions] = useState(
    initialCategories.map((category) => category.name),
  );
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { can } = usePermissions();
  const canEdit = can("accounts.edit");
  const [deleteTarget, setDeleteTarget] = useState<ExpenseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState(blankForm);
  const [customCategory, setCustomCategory] = useState("");
  const [dateValue, setDateValue] = useState<DateValue | null>(
    parseDate(today()),
  );

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const changeDate = (value: DateValue | null) => {
    setDateValue(value);
    setField("date", value ? value.toString() : "");
  };

  const submit = async () => {
    const category =
      form.category === CUSTOM_CATEGORY
        ? customCategory.trim()
        : form.category.trim();
    if (!category) {
      setError("Enter a custom category.");
      return;
    }
    if (category.toLowerCase() === "refund" && !form.referenceId.trim()) {
      setError("Reference ID is required for refund expenses.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      let resolvedCategory = category;
      if (form.category === CUSTOM_CATEGORY) {
        const created = await createExpenseCategory(category);
        resolvedCategory = created.name;
        setCategoryOptions((current) =>
          current.includes(created.name) ? current : [...current, created.name],
        );
      }

      const result = await createExpense({
        ...form,
        category: resolvedCategory,
        amount: Number(form.amount) || 0,
      });

      setData((current) => ({
        ...current,
        items: [result.item, ...current.items],
        totalAmount: current.totalAmount + result.item.amount,
      }));
      setOpen(false);
      const next = blankForm();
      setForm(next);
      setCustomCategory("");
      setDateValue(parseDate(next.date));
      toast.success("Expense created.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Expense could not be created.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await deleteExpense(deleteTarget.id);
      setData((current) => ({
        ...current,
        items: current.items.filter((item) => item.id !== deleteTarget.id),
        totalAmount: current.totalAmount - deleteTarget.amount,
      }));
      setDeleteTarget(null);
      toast.success("Expense deleted.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Expense could not be deleted.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const categories = new Set(data.items.map((item) => item.category)).size;
  const perPage = 20;
  const totalPages = Math.max(1, Math.ceil(data.items.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const pagedItems = data.items.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Expenses
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Track business expenses in one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ExportCsvButton
            filename={`expenses-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={exportExpensesCsv}
          />
          {canEdit && (
            <Button variant="success" onClick={() => setOpen(true)}>
              <Plus />
              Add expense
            </Button>
          )}
        </div>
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
          formula="Sum of all expense amounts in the selected range."
          iconClassName="bg-rose-50 text-rose-600"
          icon={<Wallet className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Entries"
          value={String(data.items.length)}
          hint="Expense records"
          formula="Number of expense records in the selected range."
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Receipt className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Categories"
          value={String(categories)}
          hint="Used categories"
          formula="Distinct expense categories used in the selected range."
          iconClassName="bg-sky-50 text-sky-600"
          icon={<Receipt className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Expense records</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Recorded business expenses.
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
              {pagedItems.map((item) => (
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
                      {canEdit && (
                        <Button
                          isIconOnly
                          variant="dangerSoft"
                          aria-label="Delete expense"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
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
        <TablePagination
          page={currentPage}
          totalPages={totalPages}
          totalResults={data.items.length}
          perPage={perPage}
          loading={false}
          itemLabel="expenses"
          onPageChange={setPage}
        />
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
                Record the expense details below.
              </p>
            </Modal.Header>
            <Modal.Body>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DatePicker
                  isRequired
                  className="w-full"
                  name="date"
                  value={dateValue}
                  onChange={changeDate}
                >
                  <Label>Date</Label>
                  <DateField.Group fullWidth>
                    <DateField.Input>
                      {(segment) => <DateField.Segment segment={segment} />}
                    </DateField.Input>
                    <DateField.Suffix>
                      <DatePicker.Trigger>
                        <DatePicker.TriggerIndicator />
                      </DatePicker.Trigger>
                    </DateField.Suffix>
                  </DateField.Group>
                  <DatePicker.Popover>
                    <Calendar aria-label="Expense date">
                      <Calendar.Header>
                        <Calendar.YearPickerTrigger>
                          <Calendar.YearPickerTriggerHeading />
                          <Calendar.YearPickerTriggerIndicator />
                        </Calendar.YearPickerTrigger>
                        <Calendar.NavButton slot="previous" />
                        <Calendar.NavButton slot="next" />
                      </Calendar.Header>
                      <Calendar.Grid>
                        <Calendar.GridHeader>
                          {(day) => (
                            <Calendar.HeaderCell>{day}</Calendar.HeaderCell>
                          )}
                        </Calendar.GridHeader>
                        <Calendar.GridBody>
                          {(date) => <Calendar.Cell date={date} />}
                        </Calendar.GridBody>
                      </Calendar.Grid>
                      <Calendar.YearPickerGrid>
                        <Calendar.YearPickerGridBody>
                          {({ year }) => (
                            <Calendar.YearPickerCell year={year} />
                          )}
                        </Calendar.YearPickerGridBody>
                      </Calendar.YearPickerGrid>
                    </Calendar>
                  </DatePicker.Popover>
                </DatePicker>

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
                      {[...categoryOptions]
                        .sort((a, b) => a.localeCompare(b))
                        .map((category) => (
                        <ListBox.Item
                          key={category}
                          id={category}
                          textValue={category}
                        >
                          {category}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                      <ListBox.Item
                        key={CUSTOM_CATEGORY}
                        id={CUSTOM_CATEGORY}
                        textValue={CUSTOM_CATEGORY}
                      >
                        {CUSTOM_CATEGORY}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>

                {form.category === CUSTOM_CATEGORY && (
                  <TextField
                    name="customCategory"
                    value={customCategory}
                    onChange={setCustomCategory}
                  >
                    <Label>Custom category</Label>
                    <Input placeholder="e.g. Packaging" />
                  </TextField>
                )}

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
                  isRequired={form.category === "Refund"}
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
                <Save />
                Save expense
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <DeleteDialog
        open={deleteTarget !== null}
        title="Delete expense?"
        description="This deletes the expense permanently."
        confirmLabel="Delete expense"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

