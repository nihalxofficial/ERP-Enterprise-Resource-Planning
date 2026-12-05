import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import AttendanceView from "@/components/employees/AttendanceView";
import { getAttendance } from "@/lib/api/operations";
import { requireAuth } from "@/lib/core/session";

function todayKey() {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

async function AttendanceContent() {
  await connection();
  const user = await requireAuth("admin", "employee");
  const isAdmin = user.role === "admin";
  const data = await getAttendance({
    dateKey: todayKey(),
    ...(isAdmin ? {} : { userId: user.id }),
  });
  return (
    <AttendanceView
      records={data.items}
      currentUserId={user.id}
      dateKey={data.dateKey}
      isAdmin={isAdmin}
    />
  );
}

export default function AttendancePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AttendanceContent />
    </Suspense>
  );
}
