"use client";

import { Card } from "@heroui/react";
import { Clock, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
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
      Icon: ShoppingBag,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Revenue",
      value: formatMoney(stats.totalRevenue, currencySymbol),
      hint: stats.rangeLabel,
      Icon: Wallet,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Average Order",
      value: formatMoney(stats.averageOrderValue, currencySymbol),
      hint: "Per order",
      Icon: TrendingUp,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Pending Orders",
      value: pending.toLocaleString("en-US"),
      hint: "Awaiting action",
      Icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, Icon, iconClass }) => (
        <Card
          key={label}
          className="gap-0 rounded-xl border border-slate-200 p-4 shadow-sm"
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconClass}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
        </Card>
      ))}
    </div>
  );
}
