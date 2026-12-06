import { backendFetch } from "@/lib/core/server";
import type {
  ActivityLogItem,
  AttendanceRecord,
  CancelRequest,
  CourierChange,
  CustomerNote,
  EmployeeTask,
  LowStockAlert,
  OperationsPageData,
  OrderActivity,
  OrderAssignment,
  ParcelHistory,
  ReceivedLog,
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

export function getOrderAssignments(id: number): Promise<OrderAssignment[]> {
  return backendFetch<OrderAssignment[]>(`/orders/${id}/assignments`);
}

export function getOrderActivity(id: number): Promise<OrderActivity[]> {
  return backendFetch<OrderActivity[]>(`/orders/${id}/activity`);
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

export function getLowStockAlerts(filters: {
  q?: string;
  status?: string;
  page?: number;
}): Promise<OperationsPageData<LowStockAlert>> {
  return backendFetch<OperationsPageData<LowStockAlert>>(
    `/inventory/low-stock?${query(filters)}`,
  );
}

export function getCustomerNotes(customerKey: string): Promise<CustomerNote[]> {
  return backendFetch<CustomerNote[]>(
    `/customers/${encodeURIComponent(customerKey)}/notes`,
  );
}

export function getCancelRequests(filters: {
  q?: string;
  status?: string;
  page?: number;
}): Promise<OperationsPageData<CancelRequest>> {
  return backendFetch<OperationsPageData<CancelRequest>>(
    `/courier/cancel-requests?${query(filters)}`,
  );
}

export function getCourierChanges(filters: {
  q?: string;
  type?: string;
  page?: number;
}): Promise<OperationsPageData<CourierChange>> {
  return backendFetch<OperationsPageData<CourierChange>>(
    `/courier/changes?${query(filters)}`,
  );
}

export function getReceivedLogs(filters: {
  q?: string;
  page?: number;
}): Promise<OperationsPageData<ReceivedLog>> {
  return backendFetch<OperationsPageData<ReceivedLog>>(
    `/courier/received?${query(filters)}`,
  );
}

export function getParcelHistory(filters: {
  q?: string;
  page?: number;
}): Promise<OperationsPageData<ParcelHistory>> {
  return backendFetch<OperationsPageData<ParcelHistory>>(
    `/courier/history?${query(filters)}`,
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
