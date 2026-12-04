import type { ReactNode } from "react";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireUser } from "@/lib/core/session";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  await requireUser();

  return <DashboardShell>{children}</DashboardShell>;
}