"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, LogIn, LogOut } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { checkIn, checkOut } from "@/lib/action/operations";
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

  const run = async (action: "in" | "out", userId?: string) => {
    try {
      if (action === "in") await checkIn(userId);
      else await checkOut(userId);
      toast.success(action === "in" ? "Checked in." : "Checked out.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Attendance failed.");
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
        <div className="flex gap-2">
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
                        {!record.checkIn && (
                          <Button
                            size="sm"
                            variant="tertiary"
                            disabled={isPending}
                            onClick={() => run("in", record.userId)}
                          >
                            Check in
                          </Button>
                        )}
                        {record.checkIn && !record.checkOut && (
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
