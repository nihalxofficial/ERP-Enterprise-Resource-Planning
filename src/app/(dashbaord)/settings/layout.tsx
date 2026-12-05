import type { ReactNode } from "react";
import { connection } from "next/server";
import { requireAuth } from "@/lib/core/session";

export default async function SettingsLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  await requireAuth("admin", "employee");
  return children;
}