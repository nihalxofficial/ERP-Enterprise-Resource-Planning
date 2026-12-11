import { backendFetch } from "@/lib/core/server";
import type { PermissionsData } from "@/types";

export async function getPermissions(): Promise<PermissionsData> {
  return backendFetch<PermissionsData>("/permissions/users", {}, true);
}
