import { ReactNode } from "react";

export interface ChildrenProps {
  children: ReactNode;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  active?: boolean;
}

export type MetricTone =
  | "slate"
  | "amber"
  | "blue"
  | "indigo"
  | "emerald"
  | "rose"
  | "orange";

export type MetricSource = "woo" | "sf";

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

export interface DeliveryRatioMetric {
  label: "Delivery Success Rate" | "Cancel Ratio" | "Partial Delivery Rate";
  percentage: number | null;
  tone: "emerald" | "rose" | "amber";
  source: MetricSource;
  note: string;
}

export interface IntegrationStatus {
  configured: boolean;
  missing: string[];
}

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

export interface CourierTrendPoint {
  label: string;
  delivered: number;
  cancelled: number;
  partial: number;
}

export interface SteadfastPaymentRow {
  id: string;
  amount: number;
  method: string;
  parcels: number | null;
  date: string;
  dateLabel: string;
}

export type DashboardRangeKey =
  | "today"
  | "7days"
  | "30days"
  | "6months"
  | "1year"
  | "all";

export interface DashboardRange {
  key: DashboardRangeKey;
  startDate: string;
  endDate: string;
  label: string;
}

export interface DashboardData {
  generatedAt: string;
  updatedAt: string;
  currencySymbol: string;
  orderOverview: OrderMetric[];
  financial: FinancialMetric[];
  steadfastMetrics: SteadfastMetric[];
  steadfastParcelStates: SteadfastParcelState[];
  steadfastRecentParcels: SteadfastRecentParcel[];
  steadfastRange: DashboardRange;
  steadfastBalance: number | null;
  steadfastAvailable: boolean;
  steadfastHasData: boolean;
  steadfastEmptyReason: string | null;
  topProducts: TopProduct[];
  topProductsNote: string;
  wooRange: DashboardRange;
  recentOrders: RecentOrder[];
  topCustomers: TopCustomer[];
  stockHealth: StockHealth;
  courierTrend: CourierTrendPoint[];
  payments: SteadfastPaymentRow[];
  paymentsNote: string;
  sales: Record<SalesPeriod, SalesPoint[]>;
  salesAvailable: boolean;
  salesNote?: string;
  delivery: DeliveryRatioMetric[];
  deliveryNote: string;
  warnings: string[];
  notes: string[];
  hasErrors: boolean;
  integrations: {
    woocommerce: IntegrationStatus;
    steadfast: IntegrationStatus;
  };
}
