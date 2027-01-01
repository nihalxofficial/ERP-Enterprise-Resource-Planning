import type { DashboardRangeKey, MetricSource, MetricTone } from "./index";

export interface SteadfastMetric {
  label: string;
  value: number | null;
  subtitle?: string;
  note: string;
  tone: MetricTone;
}

export interface SteadfastParcelState {
  state: string;
  label: string;
  count: number;
  codAmount: number;
}

export interface SteadfastRecentParcel {
  consignmentId: string;
  invoice: string;
  recipientName: string;
  codAmount: number;
  status: string;
  createdAt: string;
  createdAtLabel: string;
}

export interface SteadfastPaymentRow {
  id: string;
  amount: number;
  method: string;
  parcels: number | null;
  date: string;
  dateLabel: string;
}

export interface DeliveryRatioMetric {
  label:
    | "Delivery Success Rate"
    | "Cancel Ratio"
    | "Partial Delivery Rate";
  percentage: number | null;
  tone: "emerald" | "rose" | "amber";
  source: MetricSource;
  note: string;
}

export interface CourierTrendPoint {
  label: string;
  delivered: number;
  cancelled: number;
  partial: number;
}

interface SteadfastParcelStateCount {
  count: number;
  cod_amount: number;
}

export interface SteadfastParcelStates {
  in_review: SteadfastParcelStateCount;
  delivery_processing: SteadfastParcelStateCount;
  cod_processing: SteadfastParcelStateCount;
  return_requests: { count: number };
}

export interface SteadfastCreateOrderInput {
  invoice: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  note?: string;
  itemDescription?: string;
  orderId?: number;
  originalInvoice?: string;
  force?: boolean;
}

export interface SteadfastCreateOrderResult {
  consignmentId: string;
  trackingCode: string;
  status: string;
}

export type CourierStateFilter =
  | "all"
  | "in_review"
  | "delivery_processing"
  | "cod_processing"
  | "return_requests"
  | "delivered"
  | "cancelled"
  | "hold"
  | "exceptional"
  | "manual_link";

export type CourierSourceFilter = "all" | "external" | "internal";

export interface CourierBookingRow {
  id?: number;
  consignmentId: string;
  trackingCode: string;
  invoice: string;
  orderId?: number | null;
  matchedOrderId?: number | null;
  isExternal?: boolean;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  status: string;
  stateLabel: string;
  createdAt: string;
  webhookStatus?: string;
  note?: string;
  returnReason?: string;
  returnNote?: string;
  requestedAt?: string;
  productName?: string;
  size?: string;
  codKnown?: boolean;
  items?: Array<{ name: string; size: string; quantity: number }>;
}

export interface BookOrderResult {
  id: number;
  ok: boolean;
  skipped?: boolean;
  consignmentId?: string;
  reason?: string;
}

export interface ScanResultItem {
  productId: number | null;
  size?: string;
  name: string;
  quantity: number;
}

export interface ReturnLineCandidate {
  lineItemId: number;
  productId: number;
  name: string;
  size: string;
  outQty: number;
}

export interface ScanResult {
  scanId: number;
  storeId?: number | null;
  storeName?: string;
  consignmentId: string;
  trackingCode: string;
  invoice: string;
  orderId: number | null;
  scannedBy: string;
  device: string;
  scannedAt: string;
  returnStatus: string;
  parcelStatus: string;
  items: ScanResultItem[];
  requiresSelection?: boolean;
  candidates?: ReturnLineCandidate[];
}

export interface ScanHistoryRow {
  id: number;
  storeId?: number | null;
  storeName?: string;
  consignmentId: string;
  trackingCode: string;
  invoice: string;
  orderId: number | null;
  scannedBy: string;
  device: string;
  returnStatus: string;
  parcelStatus: string;
  scannedAt: string;
  items: ScanResultItem[];
}

export interface ScanHistoryPageData {
  rows: ScanHistoryRow[];
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  filters: { q: string; range: DashboardRangeKey };
}

export interface CourierBookingsPageData {
  balance: number | null;
  states: SteadfastParcelStates;
  bookings: CourierBookingRow[];
  filter: CourierStateFilter;
  source?: CourierSourceFilter;
  range: DashboardRangeKey;
  search?: string;
  sort?: string;
  page: number;
  totalPages: number;
  totalResults: number;
  currencySymbol: string;
  warnings: string[];
}

interface SteadfastTrackingStep {
  text: string;
  createdAt: string;
}

export interface SteadfastTrackingResult {
  query: string;
  mode: "cid" | "invoice" | "tracking";
  deliveryStatus: string;
  returnStatus?: string;
  consignmentId?: string;
  trackingCode?: string;
  invoice?: string;
  steps: SteadfastTrackingStep[];
}

export interface SteadfastReturnRequestItem {
  id: number;
  consignmentId: string;
  invoice?: string;
  trackingCode?: string;
  orderId?: number | null;
  reason: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SteadfastReturnRequestParcel {
  consignmentId: string;
  invoice: string;
  trackingCode: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  deliveryStatus: string;
  returnStatus: string;
}

export interface SteadfastReturnRequestDetail {
  id: number;
  consignmentId: string;
  invoice: string;
  trackingCode: string;
  orderId?: number | null;
  reason: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  parcel: SteadfastReturnRequestParcel;
}

export interface SteadfastReturnRequestInput {
  consignmentId?: string;
  invoice?: string;
  trackingCode?: string;
  reason?: string;
}

export interface SteadfastPickupRequestInput {
  address: string;
  policeStationId: number;
  contactNumber: string;
  estimQty?: number;
  addressId?: number;
  note?: string;
}

export interface SteadfastPoliceStationOption {
  id: number;
  name: string;
  district: string;
  searchTags?: string;
}

export interface SteadfastPickupRequestResult {
  status: string;
  message: string;
  pickupId?: number;
  createdAt?: string;
  estimQty?: number;
  note?: string;
}

export interface UnbookedWooOrder {
  id: number;
  number: string;
  customerName: string;
  phone: string;
  address: string;
  codAmount: number;
  dateCreated: string;
  isDuplicate?: boolean;
  duplicateCount?: number;
}

export interface DuplicatePurchaseProduct {
  name: string;
  /** Number of orders for this product in the 3-day window, including this order. */
  count: number;
}

export interface DuplicatePurchaseOrderRef {
  id: number;
  number: string;
  date?: string;
  dateLabel?: string;
}

export interface DuplicatePurchaseCheck {
  orderId: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  requiresConfirmation: boolean;
  products: DuplicatePurchaseProduct[];
  recentOrders: DuplicatePurchaseOrderRef[];
  checkError?: string;
}
