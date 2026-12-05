import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import TasksView from "@/components/employees/TasksView";
import { listManagedUsers } from "@/lib/api/users";
import { getTasks } from "@/lib/api/operations";
import { requireAuth } from "@/lib/core/session";

async function TasksContent() {
  await connection();
  const user = await requireAuth("admin", "employee");
  const isAdmin = user.role === "admin";
  const [tasks, employeeData] = await Promise.all([
    isAdmin ? getTasks({}) : getTasks({ userId: user.id }),
    isAdmin
      ? listManagedUsers({
          q: "",
          role: "employee",
          status: "active",
          sort: "name-asc",
          page: 1,
        })
      : Promise.resolve(null),
  ]);

  return (
    <TasksView
      tasks={tasks}
      employees={employeeData?.users ?? []}
      isAdmin={isAdmin}
      currentUserId={user.id}
    />
  );
}

export default function TasksPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <TasksContent />
    </Suspense>
  );
}
