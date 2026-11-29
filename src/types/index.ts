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

export type OrderMetricKey =
  | "total"
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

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
  label: "Delivery Success Rate" | "Cancel Ratio" | "Return Ratio";
  percentage: number | null;
  tone: "emerald" | "rose" | "amber";
  source: MetricSource;
  note: string;
}

export interface RescheduleReminder {
  id: string;
  parcelCode: string;
  rescheduleDate: string;
  rescheduleTime: string;
  parcelInfo: string;
}

export interface IntegrationStatus {
  configured: boolean;
  missing: string[];
}

export interface DashboardData {
  updatedAt: string;
  currencySymbol: string;
  orderOverview: OrderMetric[];
  financial: FinancialMetric[];
  sales: Record<SalesPeriod, SalesPoint[]>;
  salesAvailable: boolean;
  salesNote?: string;
  delivery: DeliveryRatioMetric[];
  deliveryNote: string;
  reminders: {
    supported: boolean;
    items: RescheduleReminder[];
    note: string;
    countLabel: string;
  };
  warnings: string[];
  notes: string[];
  hasErrors: boolean;
  integrations: {
    woocommerce: IntegrationStatus;
    steadfast: IntegrationStatus;
  };
}
