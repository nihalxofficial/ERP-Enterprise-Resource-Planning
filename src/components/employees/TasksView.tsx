"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Calendar, Chip, DateField, DatePicker, Label, TextArea, TextField } from "@heroui/react";
import { parseDate, type DateValue } from "@internationalized/date";
import { ListTodo, Package } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import {
  createEmployeeTask,
  updateEmployeeTaskStatus,
} from "@/lib/action/operations";
import { updateAssignmentStatus } from "@/lib/action/orders";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  EmployeeTask,
  ManagedUser,
  OrderAssignmentView,
} from "@/types";

const STATUS_OPTIONS = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
  { value: "cancelled", label: "Cancelled" },
];

export default function TasksView({
  tasks,
  employees,
  isAdmin,
  currentUserId,
  date,
  assignments = [],
}: {
  tasks: EmployeeTask[];
  employees: ManagedUser[];
  isAdmin: boolean;
  currentUserId: string;
  date: string;
  assignments?: OrderAssignmentView[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ userId: "", title: "", detail: "" });
  const [saving, setSaving] = useState(false);

  const create = async () => {
    if (!form.userId || !form.title.trim()) return;
    setSaving(true);
    try {
      await createEmployeeTask({
        userId: form.userId,
        title: form.title.trim(),
        detail: form.detail.trim(),
      });
      setForm({ userId: "", title: "", detail: "" });
      toast.success("Task assigned.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Task failed."));
    } finally {
      setSaving(false);
    }
  };

  const changeDate = (value: DateValue | null) => {
    startTransition(() => {
      router.push(`/employees/tasks${value ? `?date=${value.toString()}` : ""}`);
    });
  };

  const changeStatus = async (task: EmployeeTask, status: string) => {
    try {
      await updateEmployeeTaskStatus({ id: task.id, status });
      toast.success("Task updated.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Update failed."));
    }
  };

  const markAssignmentDone = async (assignment: OrderAssignmentView) => {
    try {
      await updateAssignmentStatus(assignment.orderId, assignment.id, "done");
      toast.success("Assignment marked done.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update assignment."));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {assignments.length > 0 && (
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4">
          <h2 className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            Order assignments ({assignments.length})
          </h2>
          <div className="space-y-2">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/orders/${assignment.orderId}`}
                      className="font-mono text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      #{assignment.orderNumber}
                    </Link>
                    <span className="text-[11px] text-slate-500">
                      {assignment.customerName || "—"}
                    </span>
                    <Chip
                      size="sm"
                      variant="soft"
                      color={assignment.status === "done" ? "success" : "warning"}
                    >
                      <Chip.Label>{assignment.status}</Chip.Label>
                    </Chip>
                  </div>
                  {assignment.note && (
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {assignment.note}
                    </p>
                  )}
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {assignment.assigneeName || assignment.assigneeId}
                    {assignment.createdBy ? ` · by ${assignment.createdBy}` : ""}
                    {" · "}
                    {new Date(assignment.createdAt).toLocaleString()}
                  </p>
                </div>
                {assignment.status !== "done" &&
                  (isAdmin || assignment.assigneeId === currentUserId) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => markAssignmentDone(assignment)}
                    >
                      Mark done
                    </Button>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ListTodo className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Work assignments
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Assign tasks to employees and track progress.
          </p>
        </div>
        <DatePicker
          className="w-[180px]"
          aria-label="Filter tasks date"
          value={date ? parseDate(date) : null}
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
            <Calendar aria-label="Task date">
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
                  {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                </Calendar.GridHeader>
                <Calendar.GridBody>
                  {(date) => <Calendar.Cell date={date} />}
                </Calendar.GridBody>
              </Calendar.Grid>
            </Calendar>
          </DatePicker.Popover>
        </DatePicker>
      </div>

      {isAdmin && (
        <div className="soft-panel rounded-2xl p-4">
          <h2 className="text-xs font-bold text-slate-800">Assign a task</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FilterSelect
              label="Employee"
              value={form.userId}
              options={employees.map((employee) => ({
                value: employee.id,
                label: employee.name,
              }))}
              onChange={(value) =>
                setForm((current) => ({ ...current, userId: value }))
              }
            />
            <TextField
              name="title"
              value={form.title}
              onChange={(value) =>
                setForm((current) => ({ ...current, title: value }))
              }
            >
              <Label>Task title</Label>
              <Input placeholder="Call customer, check stock, verify parcel…" />
            </TextField>
            <div className="sm:col-span-2">
              <TextField
                name="detail"
                value={form.detail}
                onChange={(value) =>
                  setForm((current) => ({ ...current, detail: value }))
                }
              >
                <Label>Details</Label>
                <TextArea rows={2} />
              </TextField>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <Button
              variant="primary"
              size="sm"
              isPending={saving}
              disabled={!form.userId || !form.title.trim()}
              onClick={create}
            >
              Assign task
            </Button>
          </div>
        </div>
      )}

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Task</th>
                <th className="px-4 py-3 font-bold">Assigned to</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => {
                const employee = employees.find((item) => item.id === task.userId);
                const canEdit = isAdmin || task.userId === currentUserId;
                return (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">{task.title}</p>
                      {task.detail && (
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          {task.detail}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {employee?.name || task.userId}
                    </td>
                    <td className="px-4 py-3">
                      {canEdit ? (
                        <FilterSelect
                          hideLabel
                          label="Status"
                          value={task.status}
                          options={STATUS_OPTIONS}
                          onChange={(value) => changeStatus(task, value)}
                        />
                      ) : (
                        <span className="capitalize">{task.status}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(task.createdAt).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    No tasks assigned.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {isPending && (
          <p className="px-4 py-2 text-[10px] text-slate-400">Refreshing…</p>
        )}
      </div>
    </div>
  );
}
