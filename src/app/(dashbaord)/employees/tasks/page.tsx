import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import TasksView from "@/components/employees/TasksView";
import { listManagedUsers } from "@/lib/api/users";
import { getTasks } from "@/lib/api/operations";
import { getAllAssignments, getMyAssignments } from "@/lib/api/orders";
import { requireAuth } from "@/lib/core/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

async function TasksContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const user = await requireAuth("admin", "employee");
  const isAdmin = user.role === "admin";
  const params = await searchParams;
  const date = first(params.date);
  const [tasks, employeeData, assignments] = await Promise.all([
    isAdmin ? getTasks({ date }) : getTasks({ userId: user.id, date }),
    isAdmin
      ? listManagedUsers({
          q: "",
          role: "employee",
          status: "active",
          sort: "name-asc",
          page: 1,
        })
      : Promise.resolve(null),
    isAdmin
      ? getAllAssignments().catch(() => [])
      : getMyAssignments().catch(() => []),
  ]);

  return (
    <TasksView
      key={date}
      tasks={tasks}
      employees={employeeData?.users ?? []}
      isAdmin={isAdmin}
      currentUserId={user.id}
      date={date}
      assignments={assignments}
    />
  );
}

export default function TasksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <TasksContent searchParams={searchParams} />
    </Suspense>
  );
}