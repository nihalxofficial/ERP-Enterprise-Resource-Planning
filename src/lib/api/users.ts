import { backendFetch } from "@/lib/core/server";
import type { ManagedUsersPageData, UserListFilters } from "@/types";

export interface AssignableEmployee {
  id: string;
  name: string;
  permitted: boolean;
}

export async function getAssignableEmployees(): Promise<AssignableEmployee[]> {
  return backendFetch<AssignableEmployee[]>("/users/assignable");
}

export function listManagedUsers(
  filters: UserListFilters,
): Promise<ManagedUsersPageData> {
  const query = new URLSearchParams({
    q: filters.q,
    role: filters.role,
    status: filters.status,
    sort: filters.sort,
    page: String(filters.page),
  });

  return backendFetch<ManagedUsersPageData>(`/users?${query.toString()}`);
}
