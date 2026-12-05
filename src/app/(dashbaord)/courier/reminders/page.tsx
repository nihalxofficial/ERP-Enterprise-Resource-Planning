import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierRemindersView from "@/components/courier/CourierRemindersView";
import { getReminders } from "@/lib/api/reminders";

async function Content() {
  await connection();
  const data = await getReminders();
  return <CourierRemindersView initialData={data} />;
}

export default function CourierRemindersPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}