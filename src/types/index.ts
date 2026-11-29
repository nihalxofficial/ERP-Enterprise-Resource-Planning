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

export interface OrderOverviewStat {
  label: string;
  value: number;
  tone: "slate" | "amber" | "blue" | "indigo" | "emerald" | "rose" | "orange";
}

export interface FinancialMetric {
  label: "Revenue" | "Net Profit";
  amount: number;
  subtitle: string;
}

export interface SalesPoint {
  label: string;
  amount: number;
}

export type SalesPeriod = "daily" | "weekly" | "monthly";

export interface DeliveryRatio {
  label: "Delivery Success Rate" | "Cancel Ratio" | "Return Ratio";
  percentage: number;
  tone: "emerald" | "rose" | "amber";
}

export interface RescheduleReminder {
  id: string;
  parcelCode: string;
  rescheduleDate: string;
  rescheduleTime: string;
  parcelInfo: string;
}
