import type { DashboardRangeKey, MetricSource, MetricTone } from "./index";

export type OrderMetricKey = "total" | "pending" | "confirmed" | "cancelled";

export interface OrderMetric {
  key: OrderMetricKey;
  label: string;
  tone: MetricTone;
  source: MetricSource;
  value: number | null;
  note: string;
}

export interface FinancialMetric {
  label: "Revenue" | "Gross Profit";
  amount: number | null;
  subtitle: string;
  note: string;
  source: MetricSource;
  partial?: boolean;
}

export interface SalesPoint {
  label: string;
  amount: number;
}

export type SalesPeriod = "daily" | "weekly" | "monthly";

export interface TopProduct {
  id: number;
  name: string;
  quantity: number;
  revenue: number;
}

export interface RecentOrder {
  id: number;
  number: string;
  customer: string;
  status: string;
  total: number;
  date: string;
  dateLabel: string;
}

export interface TopCustomer {
  key: string;
  name: string;
  orders: number;
  spend: number;
}

export interface StockHealth {
  totalProducts: number;
  lowStock: number;
  outOfStock: number;
}

export interface OrderStatusTotal {
  slug: string;
  name: string;
  total: number;
}

export interface SalesReport {
  totalSales: number;
  totalOrders: number;
  totals: Record<string, { sales: number; orders: number }>;
}

export interface WooOrderMeta {
  key: string;
  value: unknown;
}

export interface WooOrderLineItem {
  product_id: number;
  variation_id?: number;
  name?: string;
  quantity: number;
  total: string;
  meta_data?: WooOrderMeta[];
}

export interface WooProduct {
  id: number;
  name?: string;
  sku?: string;
  type?: string;
  price?: string;
  stock_status?: string;
  stock_quantity?: number | null;
  manage_stock?: boolean;
  low_stock_amount?: number | null;
  meta_data?: WooOrderMeta[];
  cost_of_goods_sold?: {
    values?: Array<{ defined_value?: number | string }>;
  };
}

export interface WooOrderBilling {
  first_name?: string;
  last_name?: string;
  email?: string;
  company?: string;
  phone?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

export interface WooOrder {
  id: number;
  number?: string;
  status: string;
  date_created: string;
  total: string;
  subtotal?: string;
  discount_total?: string;
  shipping_total?: string;
  payment_method?: string;
  payment_method_title?: string;
  customer_note?: string;
  currency?: string;
  billing?: WooOrderBilling;
  shipping?: WooOrderBilling;
  meta_data?: WooOrderMeta[];
  line_items?: WooOrderLineItem[];
}

export interface WooOrderNote {
  id: number;
  note: string;
  date_created: string;
  customer_note: boolean;
}

export type WooOrderStatus =
  | "pending"
  | "processing"
  | "on-hold"
  | "completed"
  | "cancelled"
  | "refunded"
  | "failed"
  | "trash";

export interface OrderListItem {
  id: number;
  number: string;
  customer: string;
  email: string;
  phone: string;
  status: string;
  total: number;
  items: number;
  date: string;
  dateLabel: string;
  paymentMethod: string;
  city: string;
}

export interface OrderLineItemView {
  id: number;
  name: string;
  quantity: number;
  total: number;
}

export interface OrderNoteView {
  id: number;
  note: string;
  dateLabel: string;
  customerNote: boolean;
}

export interface OrderDetail {
  id: number;
  number: string;
  status: string;
  total: number;
  subtotal: number;
  shippingTotal: number;
  discountTotal: number;
  currencySymbol: string;
  dateLabel: string;
  customerName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  address1: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  paymentMethod: string;
  customerNote: string;
  items: OrderLineItemView[];
  notes: OrderNoteView[];
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  statusTotals: OrderStatusTotal[];
  rangeLabel: string;
  startDate: string;
  endDate: string;
  updatedAt: string;
}

export interface OrderProductOption {
  id: number;
  name: string;
  price: number;
}

export type OrderSortKey =
  | "date-desc"
  | "date-asc"
  | "id-desc"
  | "id-asc"
  | "modified-desc";

export interface OrderListFilters {
  status: string;
  search: string;
  page: number;
  range: DashboardRangeKey;
  sort: OrderSortKey;
}

export interface OrderListPageData {
  orders: OrderListItem[];
  page: number;
  perPage: number;
  hasMore: boolean;
  totalPages: number;
  totalResults: number;
  stats: OrderStats;
  currencySymbol: string;
  filters: OrderListFilters;
  warnings: string[];
}

export interface OrderCreateInput {
  firstName: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  productId: number;
  quantity: number;
  status?: WooOrderStatus;
  customerNote?: string;
  paymentMethod?: string;
}

export interface OrderUpdateInput {
  status?: WooOrderStatus;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  customerNote?: string;
}

export interface OrderNoteInput {
  note: string;
  customerNote?: boolean;
}

export interface OrderBulkUpdateInput {
  ids: number[];
  status: WooOrderStatus;
}

export interface OrderBulkResult {
  updated: number[];
  failed: Array<{ id: number; error: string }>;
  booked: number[];
  bookingErrors: Array<{ id: number; error: string }>;
}
