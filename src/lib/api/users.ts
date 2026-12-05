import { backendFetch } from "@/lib/core/server";
import type { ManagedUsersPageData, UserListFilters } from "@/types";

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
