import { Suspense } from "react";
import { connection } from "next/server";
import EmployeesView from "@/components/employees/EmployeesView";
import { listManagedUsers } from "@/lib/api/users";
import { requireAuth } from "@/lib/core/session";

async function EmployeesContent() {
  await connection();
  const admin = await requireAuth("admin");
  const users = await listManagedUsers();

  return <EmployeesView initialUsers={users} currentUserId={admin.id} />;
}

export default function EmployeesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 soft-card">
          Loading employees…
        </div>
      }
    >
      <EmployeesContent />
    </Suspense>
  );
}
