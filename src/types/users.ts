export type UserRole = "user" | "employee" | "admin";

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
}
