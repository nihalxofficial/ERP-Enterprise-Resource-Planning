import type { ReactNode } from "react";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";

export default async function SettingsLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  await requirePermission("manageSettings");
  return children;
}