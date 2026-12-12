"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  DateField,
  DatePicker,
  Label,
} from "@heroui/react";
import { parseDate, type DateValue } from "@internationalized/date";
import { CalendarCheck, Download, LogIn, LogOut } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { checkIn, checkOut, exportAttendanceCsv } from "@/lib/action/operations";
import { getErrorMessage } from "@/lib/core/errors";
import type { AttendanceRecord } from "@/types";

function timeLabel(value: string | null) {
  return value ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
}

export default function AttendanceView({
  records,
  currentUserId,
  dateKey,
  isAdmin,
}: {
  records: AttendanceRecord[];
  currentUserId: string;
  dateKey: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const mine = records.find((record) => record.userId === currentUserId);
  const today = (() => {
    const date = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  })();
  const isToday = dateKey === today;

  const [exportRange, setExportRange] = useState("today");
  const [exportFrom, setExportFrom] = useState<DateValue | null>(
    parseDate(today),
  );
  const [exportTo, setExportTo] = useState<DateValue | null>(parseDate(today));
  const [exporting, setExporting] = useState(false);

  const shiftKey = (key: string, days: number) => {
    const date = new Date(`${key}T00:00:00`);
    date.setDate(date.getDate() + days);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };

  const handleExport = async () => {
    let from = today;
    let to = today;
    if (exportRange === "7") from = shiftKey(today, -6);
    else if (exportRange === "30") from = shiftKey(today, -29);
    else if (exportRange === "custom") {
      if (!exportFrom || !exportTo) {
        toast.error("Pick both from and to dates.");
        return;
      }
      from = exportFrom.toString();
      to = exportTo.toString();
    }

    setExporting(true);
    try {
      const { filename, csv } = await exportAttendanceCsv({ from, to });
      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  const changeDate = (value: DateValue | null) => {
    if (!value) return;
    startTransition(() => {
      router.push(`/employees/attendance?date=${value.toString()}`);
    });
  };

  const run = async (action: "in" | "out", userId?: string) => {
    try {
      if (action === "in") await checkIn(userId);
      else await checkOut(userId);
      toast.success(action === "in" ? "Checked in." : "Checked out.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Attendance failed."));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Attendance
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {dateKey} · {records.length} check-ins
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <DatePicker
            className="w-[180px]"
            aria-label="Filter attendance date"
            value={parseDate(dateKey)}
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
              <Calendar aria-label="Attendance date">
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
              </Calendar>
            </DatePicker.Popover>
          </DatePicker>
          {isToday && (
            <>
              <Button
                variant="secondary"
                disabled={Boolean(mine?.checkIn) || isPending}
                onClick={() => run("in")}
              >
                <LogIn className="h-3.5 w-3.5" />
                Check in
              </Button>
              <Button
                variant="primary"
                disabled={!mine?.checkIn || Boolean(mine?.checkOut) || isPending}
                onClick={() => run("out")}
              >
                <LogOut className="h-3.5 w-3.5" />
                Check out
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-end gap-2">
            <FilterSelect
              label="Export range"
              className="w-[170px]"
              value={exportRange}
              options={[
                { value: "today", label: "Today" },
                { value: "7", label: "Last 7 days" },
                { value: "30", label: "Last 30 days" },
                { value: "custom", label: "Custom" },
              ]}
              onChange={setExportRange}
            />
            {exportRange === "custom" && (
              <>
                <DatePicker
                  className="w-[160px]"
                  aria-label="Export from date"
                  value={exportFrom}
                  onChange={setExportFrom}
                >
                  <Label>From</Label>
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
                    <Calendar aria-label="Export from date">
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
                    </Calendar>
                  </DatePicker.Popover>
                </DatePicker>

                <DatePicker
                  className="w-[160px]"
                  aria-label="Export to date"
                  value={exportTo}
                  onChange={setExportTo}
                >
                  <Label>To</Label>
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
                    <Calendar aria-label="Export to date">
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
                    </Calendar>
                  </DatePicker.Popover>
                </DatePicker>
              </>
            )}
          </div>
          <Button
            variant="secondary"
            isPending={exporting}
            onClick={handleExport}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Employee</th>
                <th className="px-4 py-3 font-bold">Department</th>
                <th className="px-4 py-3 font-bold">Check in</th>
                <th className="px-4 py-3 font-bold">Check out</th>
                <th className="px-4 py-3 font-bold">Status</th>
                {isAdmin && <th className="px-4 py-3 text-right font-bold">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">
                      {record.user?.name || record.userId}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {record.user?.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {record.user?.department || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {timeLabel(record.checkIn)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {timeLabel(record.checkOut)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                      {record.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {isToday && !record.checkIn && (
                          <Button
                            size="sm"
                            variant="tertiary"
                            disabled={isPending}
                            onClick={() => run("in", record.userId)}
                          >
                            Check in
                          </Button>
                        )}
                        {isToday && record.checkIn && !record.checkOut && (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isPending}
                            onClick={() => run("out", record.userId)}
                          >
                            Check out
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-4 py-10 text-center text-slate-500">
                    No attendance records for today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
