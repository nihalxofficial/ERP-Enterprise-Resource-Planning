export interface OrderAssignment {
  id: number;
  orderId: number;
  assigneeId: string;
  assigneeName: string | null;
  status: string;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderActivity {
  id: number;
  orderId: number;
  action: string;
  detail: string | null;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface StockMovement {
  id: number;
  productId: number;
  variationId: number | null;
  productName: string | null;
  type: string;
  quantity: number;
  beforeQty: number | null;
  afterQty: number | null;
  orderId: number | null;
  actorId: string | null;
  actorName: string | null;
  note: string | null;
  createdAt: string;
}

export interface LowStockAlert {
  id: number;
  productId: number;
  variationId: number | null;
  productName: string;
  sku: string | null;
  stock: number;
  threshold: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OperationsPageData<T> {
  items: T[];
  filters: { q: string; page: number; [key: string]: string | number };
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
}

export interface CustomerNote {
  id: number;
  customerKey: string;
  customerId: number | null;
  customerEmail: string | null;
  phone: string | null;
  note: string;
  createdBy: string | null;
  createdAt: string;
}

export interface CancelRequest {
  id: number;
  orderId: number | null;
  consignmentId: string | null;
  invoice: string | null;
  reason: string;
  status: string;
  requestedBy: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CourierChange {
  id: number;
  orderId: number | null;
  consignmentId: string | null;
  invoice: string | null;
  type: string;
  oldValue: string | null;
  newValue: string | null;
  note: string | null;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface ReceivedLog {
  id: number;
  consignmentId: string | null;
  trackingCode: string | null;
  invoice: string | null;
  orderId: number | null;
  receiverName: string | null;
  receivedAt: string;
  scannedBy: string | null;
  batchId: string | null;
  returnCharge: number;
  stockRestored: boolean;
  note: string | null;
  createdAt: string;
}

export interface ParcelHistory {
  id: number;
  consignmentId: string;
  trackingCode: string | null;
  invoice: string | null;
  orderId: number | null;
  status: string;
  state: string | null;
  codAmount: number | null;
  recipientName: string | null;
  recipientPhone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: number;
  userId: string;
  dateKey: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    department: string | null;
  } | null;
}

export interface EmployeeTask {
  id: number;
  userId: string;
  title: string;
  detail: string | null;
  orderId: number | null;
  status: string;
  dueAt: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogItem {
  id: number;
  actor: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  meta: unknown;
  createdAt: string;
}

export interface StorePreview {
  id: number;
  name: string;
  domain: string;
  status: string;
}
