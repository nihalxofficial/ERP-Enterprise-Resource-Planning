import { backendFetch } from "@/lib/core/server";
import type {
  ActivityLogItem,
  AttendanceRecord,
  CustomerNote,
  EmployeeTask,
  OperationsPageData,
  StockMovement,
} from "@/types";

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== "all") {
      search.set(key, String(value));
    }
  }
  return search.toString();
}

export function getStockMovements(filters: {
  q?: string;
  type?: string;
  sort?: string;
  page?: number;
}): Promise<OperationsPageData<StockMovement>> {
  return backendFetch<OperationsPageData<StockMovement>>(
    `/inventory/movements?${query(filters)}`,
  );
}

export function getCustomerNotes(customerKey: string): Promise<CustomerNote[]> {
  return backendFetch<CustomerNote[]>(
    `/customers/${encodeURIComponent(customerKey)}/notes`,
  );
}

export function getAttendance(filters: {
  q?: string;
  status?: string;
  dateKey?: string;
  userId?: string;
}): Promise<{
  items: AttendanceRecord[];
  dateKey: string;
  status: string;
}> {
  return backendFetch(`/users/attendance?${query(filters)}`);
}

export function getTasks(filters: {
  userId?: string;
  status?: string;
  date?: string;
}): Promise<EmployeeTask[]> {
  return backendFetch<EmployeeTask[]>(`/users/tasks?${query(filters)}`);
}

export function getActivityLogs(filters: {
  domain?: string;
  q?: string;
  date?: string;
  role?: string;
  page?: number;
  limit?: number;
}): Promise<OperationsPageData<ActivityLogItem>> {
  return backendFetch<OperationsPageData<ActivityLogItem>>(
    `/activity?${query({ limit: 30, ...filters })}`,
  );
}
