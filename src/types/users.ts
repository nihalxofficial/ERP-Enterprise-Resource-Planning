export type UserRole = "user" | "employee" | "admin";
export type UserSortKey =
  | "newest"
  | "oldest"
  | "name-asc"
  | "name-desc"
  | "role-asc";

export interface UserListFilters {
  q: string;
  role: "all" | UserRole;
  status: "all" | "active" | "suspended";
  sort: UserSortKey;
  page: number;
}

export interface ManagedUsersPageData {
  users: ManagedUser[];
  filters: UserListFilters;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  stats: {
    total: number;
    admins: number;
    employees: number;
    users: number;
    active: number;
    suspended: number;
  };
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  employeeCode: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  orderAssignments: number;
  customerAssignments: number;
}
