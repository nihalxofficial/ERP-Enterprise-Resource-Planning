import { Suspense } from "react";
import { connection } from "next/server";
import DashboardLoading from "@/components/ui/DashboardLoading";
import ProfileInformationView from "@/components/settings/ProfileInformationView";
import { requireAuth } from "@/lib/core/session";

async function InformationContent() {
  await connection();
  const user = await requireAuth("admin", "employee");

  return (
    <ProfileInformationView
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        phone: user.phone ?? "",
        department: user.department ?? "",
        designation: user.designation ?? "",
        employeeCode: user.employeeCode ?? "",
      }}
    />
  );
}

export default function InformationPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <InformationContent />
    </Suspense>
  );
}
