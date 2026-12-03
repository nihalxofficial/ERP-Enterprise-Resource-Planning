"use client";

import { Clock, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import type { OrderStats as OrderStatsData } from "@/types";

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

export default function OrderStats({
  stats,
  currencySymbol,
}: {
  stats: OrderStatsData;
  currencySymbol: string;
}) {
  const pending =
    stats.statusTotals.find((item) => item.slug === "pending")?.total ?? 0;

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-US"),
      hint: stats.rangeLabel,
      formula: "Count of WooCommerce orders matching the selected range.",
      Icon: ShoppingBag,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Revenue",
      value: formatMoney(stats.totalRevenue, currencySymbol),
      hint: stats.rangeLabel,
      formula: "Sum of WooCommerce order totals in the selected range.",
      Icon: Wallet,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Average Order",
      value: formatMoney(stats.averageOrderValue, currencySymbol),
      hint: "Per order",
      formula: "Total Revenue / Total Orders.",
      Icon: TrendingUp,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Pending Orders",
      value: pending.toLocaleString("en-US"),
      hint: "Awaiting action",
      formula: "Orders currently in WooCommerce pending status.",
      Icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, formula, Icon, iconClass }) => (
        <StatCard
          key={label}
          label={label}
          value={value}
          hint={hint}
          formula={formula}
          iconClassName={iconClass}
          icon={<Icon className="h-[18px] w-[18px]" />}
        />
      ))}
    </div>
  );
}
