import { ReactNode } from "react";
import type {
  FinancialMetric,
  OrderMetric,
  RecentOrder,
  SalesPeriod,
  SalesPoint,
  StockHealth,
  TopCustomer,
  TopProduct,
} from "./woocommerce";
import type {
  CourierTrendPoint,
  DeliveryRatioMetric,
  SteadfastMetric,
  SteadfastParcelState,
  SteadfastPaymentRow,
  SteadfastRecentParcel,
} from "./steadfast";

export * from "./woocommerce";
export * from "./steadfast";
export * from "./accounts";
export * from "./expenses";
export * from "./reminders";
export * from "./permissions";
export * from "./users";
export * from "./operations";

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

interface IntegrationStatus {
  configured: boolean;
  missing: string[];
}

export type DashboardRangeKey =
  | "today"
  | "yesterday"
  | "7days"
  | "30days"
  | "6months"
  | "1year"
  | "all";

interface DashboardRange {
  key: DashboardRangeKey;
  startDate: string;
  endDate: string;
  label: string;
}

export type ReportRangeKey = "7days" | "30days" | "6months" | "1year" | "all";

export interface ReportsData {
  storeId?: number | null;
  storeName?: string;
  dateBasis?: "booking_date";
  lastSyncedAt?: string | null;
  rangeKey: ReportRangeKey;
  rangeLabel: string;
  fromDate: string;
  toDate: string;
  generatedAt: string;
  currencySymbol: string;
  totalSales: number;
  totalOrders: number;
  topProducts: DashboardData["topProducts"];
  topCustomers: DashboardData["topCustomers"];
  sales: DashboardData["sales"];
  salesAvailable: boolean;
  salesNote?: string;
  delivery: DashboardData["delivery"];
  deliveryNote: string;
  salesSeries: Array<{ label: string; sales: number; orders: number }>;
  courierStats: {
    total: number;
    delivered: number;
    partial: number;
    cancelled: number;
    pending: number;
    successRate: number;
    cancelRate: number;
    returnRequestsCount: number;
  };
  operationStats: {
    exchangeCount: number;
    rescheduleCount: number;
    receivedCount: number;
    returnChargeTotal: number;
    barcodeReturnRatio: number;
  };
  employeePerformance: Array<{
    name: string;
    assigned: number;
    completed: number;
  }>;
  warnings: string[];
}

interface DashboardReminder {
  id: number;
  type: string;
  referenceId: string | null;
  dueAt: string;
  status: string;
  note: string | null;
}

export interface DashboardData {
  storeId?: number | null;
  storeName?: string;
  dateBasis?: "booking_date";
  lastSyncedAt?: string | null;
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
  todayReminders: DashboardReminder[];
  warnings: string[];
  notes: string[];
  hasErrors: boolean;
  integrations: {
    woocommerce: IntegrationStatus;
    steadfast: IntegrationStatus;
  };
}
