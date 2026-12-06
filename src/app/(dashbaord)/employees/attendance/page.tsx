import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import AttendanceView from "@/components/employees/AttendanceView";
import { getAttendance } from "@/lib/api/operations";
import { requireAuth } from "@/lib/core/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function todayKey() {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function normalizeDate(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return todayKey();
  const parsed = new Date(`${raw}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? todayKey() : raw;
}

async function AttendanceContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const user = await requireAuth("admin", "employee");
  const isAdmin = user.role === "admin";
  const params = await searchParams;
  const data = await getAttendance({
    dateKey: normalizeDate(params.date),
    ...(isAdmin ? {} : { userId: user.id }),
  });
  return (
    <AttendanceView
      key={data.dateKey}
      records={data.items}
      currentUserId={user.id}
      dateKey={data.dateKey}
      isAdmin={isAdmin}
    />
  );
}

export default function AttendancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AttendanceContent searchParams={searchParams} />
    </Suspense>
  );
}
