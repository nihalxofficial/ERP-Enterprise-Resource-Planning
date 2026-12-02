import type { MetricSource, MetricTone } from "./index";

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
}

export interface WooOrder {
  id: number;
  number?: string;
  status: string;
  date_created: string;
  total: string;
  billing?: WooOrderBilling;
  meta_data?: WooOrderMeta[];
  line_items?: WooOrderLineItem[];
}
