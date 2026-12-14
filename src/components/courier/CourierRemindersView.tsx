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
  TimeField,
  type TimeValue,
} from "@heroui/react";
import {
  parseDate,
  parseTime,
  type DateValue,
} from "@internationalized/date";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Clock,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportRemindersCsv } from "@/lib/action/exports";
import DeleteDialog from "@/components/ui/DeleteDialog";
import StatCard from "@/components/ui/StatCard";
import TablePagination from "@/components/ui/TablePagination";
import {
  createReminder,
  deleteReminder,
  updateReminderStatus,
} from "@/lib/action/reminders";
import { getErrorMessage } from "@/lib/core/errors";
import type { ReminderItem, RemindersData } from "@/types";

const TYPES = [
  { value: "Exchange", label: "Exchange" },
  { value: "Reschedule", label: "Reschedule" },
];

function defaultDueAt() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDue(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusClass(status: ReminderItem["status"]) {
  if (status === "done") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "cancelled") return "border-slate-200 bg-slate-100 text-slate-600";
  return "border-amber-200 bg-amber-50 text-amber-700";
}

export default function CourierRemindersView({
  initialData,
}: {
  initialData: RemindersData;
}) {
  const [data, setData] = useState(initialData);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ReminderItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    type: "Exchange",
    referenceId: "",
    dueAt: defaultDueAt(),
    note: "",
  });
  const [dueDate, setDueDate] = useState<DateValue | null>(() =>
    parseDate(defaultDueAt().slice(0, 10)),
  );
  const [dueTime, setDueTime] = useState<TimeValue | null>(() =>
    parseTime(defaultDueAt().slice(11, 16)),
  );

  const changeDue = (date: DateValue | null, time: TimeValue | null) => {
    setDueDate(date);
    setDueTime(time);

    if (!date || !time) {
      setForm((current) => ({ ...current, dueAt: "" }));
      return;
    }

    const hour = String(time.hour).padStart(2, "0");
    const minute = String(time.minute).padStart(2, "0");
    setForm((current) => ({
      ...current,
      dueAt: `${date.toString()}T${hour}:${minute}`,
    }));
  };

  const resetForm = () => {
    const dueAt = defaultDueAt();
    setForm({ type: "Exchange", referenceId: "", dueAt, note: "" });
    setDueDate(parseDate(dueAt.slice(0, 10)));
    setDueTime(parseTime(dueAt.slice(11, 16)));
  };

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      const dueDateObj = new Date(`${form.dueAt}:00`);
      const isoDueAt = Number.isNaN(dueDateObj.getTime())
        ? form.dueAt
        : dueDateObj.toISOString();
      const result = await createReminder({ ...form, dueAt: isoDueAt });
      setData((current) => ({
        ...current,
        items: [...current.items, result.item].sort((a, b) =>
          a.dueAt.localeCompare(b.dueAt),
        ),
      }));
      setOpen(false);
      resetForm();
      toast.success("Reminder created.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Reminder could not be created.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (item: ReminderItem, status: ReminderItem["status"]) => {
    try {
      await updateReminderStatus(item.id, status);
      setData((current) => ({
        ...current,
        items: current.items.map((row) =>
          row.id === item.id ? { ...row, status } : row,
        ),
      }));
      toast.success(`Reminder marked ${status}.`);
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Reminder could not be updated.",
      );
      setError(message);
      toast.error(message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReminder(deleteTarget.id);
      setData((current) => ({
        ...current,
        items: current.items.filter((row) => row.id !== deleteTarget.id),
      }));
      setDeleteTarget(null);
      toast.success("Reminder deleted.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Reminder could not be deleted.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const pending = data.items.filter((item) => item.status === "pending").length;
  const done = data.items.filter((item) => item.status === "done").length;
  const today = data.items.filter(
    (item) => new Date(item.dueAt).toDateString() === new Date().toDateString(),
  ).length;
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
          <Button variant="ghost" size="sm" href="/courier">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to bookings
          </Button>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
            Exchange &amp; reschedule reminders
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Keep exchange and reschedule follow-ups in one place.
          </p>
        </div>
        <ExportCsvButton
          filename={`reminders-${new Date().toISOString().slice(0, 10)}.csv`}
          onExport={exportRemindersCsv}
        />
        <Button variant="success" onClick={() => setOpen(true)}>
          <Plus />
          Add reminder
        </Button>
      </div>

      {error && (
        <div className="soft-card rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pending" value={String(pending)} hint="Waiting" formula="Reminders with status pending." iconClassName="bg-amber-50 text-amber-600" icon={<Clock className="h-[18px] w-[18px]" />} />
        <StatCard label="Due Today" value={String(today)} hint="Today" formula="Reminders due today in store timezone." iconClassName="bg-rose-50 text-rose-600" icon={<CalendarClock className="h-[18px] w-[18px]" />} />
        <StatCard label="Done" value={String(done)} hint="Completed" formula="Reminders with status done." iconClassName="bg-emerald-50 text-emerald-600" icon={<Check className="h-[18px] w-[18px]" />} />
        <StatCard label="Total" value={String(data.items.length)} hint="All reminders" formula="All reminders returned by the API." iconClassName="bg-indigo-50 text-indigo-600" icon={<CalendarClock className="h-[18px] w-[18px]" />} />
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Reminder list</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {pending} pending · {done} done
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Reference</th>
                <th className="px-4 py-3 font-bold">Due</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Note</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-800">{item.type}</td>
                  <td className="px-4 py-3 text-slate-600">{item.referenceId || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDue(item.dueAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-slate-600">{item.note || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {item.status === "pending" ? (
                        <>
                          <Button
                            isIconOnly
                            variant="successSoft"
                            aria-label="Mark done"
                            onClick={() => setStatus(item, "done")}
                          >
                            <Check />
                          </Button>
                          <Button
                            isIconOnly
                            variant="warningSoft"
                            aria-label="Cancel reminder"
                            onClick={() => setStatus(item, "cancelled")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <span className="self-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Final
                        </span>
                      )}
                      <Button isIconOnly variant="dangerSoft" aria-label="Delete reminder" onClick={() => setDeleteTarget(item)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No reminders yet.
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
          itemLabel="reminders"
          onPageChange={setPage}
        />
      </div>

      <Modal.Backdrop isOpen={open} onOpenChange={(isOpen) => !isOpen && setOpen(false)}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[540px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Add reminder</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                Set the follow-up details below.
              </p>
            </Modal.Header>
            <Modal.Body>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Select fullWidth aria-label="Reminder type" value={form.type} onChange={(value) => setForm((c) => ({ ...c, type: String(value ?? "Exchange") }))}>
                    <Label>Type</Label>
                    <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                    <Select.Popover><ListBox>
                      {TYPES.map((type) => (
                        <ListBox.Item key={type.value} id={type.value} textValue={type.label}>
                          {type.label}<ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox></Select.Popover>
                  </Select>
                </div>
                <DatePicker
                  isRequired
                  className="w-full"
                  name="dueDate"
                  value={dueDate}
                  onChange={(value) => changeDue(value, dueTime)}
                >
                  <Label>Due date</Label>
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
                    <Calendar aria-label="Reminder due date">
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
                <TimeField
                  isRequired
                  className="w-full"
                  name="dueTime"
                  value={dueTime}
                  onChange={(value) => changeDue(dueDate, value)}
                >
                  <Label>Due time</Label>
                  <TimeField.Group fullWidth>
                    <TimeField.Input>
                      {(segment) => <TimeField.Segment segment={segment} />}
                    </TimeField.Input>
                    <TimeField.Suffix>
                      <Clock className="h-4 w-4 text-slate-400" />
                    </TimeField.Suffix>
                  </TimeField.Group>
                </TimeField>
                <div className="sm:col-span-2">
                  <TextField name="referenceId" value={form.referenceId} onChange={(value) => setForm((c) => ({ ...c, referenceId: value }))}>
                    <Label>Order / parcel reference</Label><Input placeholder="Order ID, invoice, consignment ID" />
                  </TextField>
                </div>
                <div className="sm:col-span-2">
                  <TextField name="note" value={form.note} onChange={(value) => setForm((c) => ({ ...c, note: value }))}>
                    <Label>Note</Label><TextArea rows={3} />
                  </TextField>
                </div>
              </div>
              {error && <Card className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">{error}</Card>}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="primary" isPending={saving} onClick={submit} disabled={!form.dueAt}>
                <Save />
                Save reminder
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <DeleteDialog
        open={deleteTarget !== null}
        title="Delete reminder?"
        description="This deletes the reminder permanently."
        confirmLabel="Delete reminder"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

