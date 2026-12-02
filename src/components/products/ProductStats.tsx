"use client";

import { AlertTriangle, Boxes, CheckCircle2, Package } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import type { ProductStats as ProductStatsData } from "@/types";

export default function ProductStats({
  stats,
}: {
  stats: ProductStatsData;
}) {
  const cards = [
    {
      label: "Total Products",
      value: stats.total,
      hint: "Woo catalog",
      Icon: Package,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "In Stock",
      value: stats.inStock,
      hint: "Available now",
      Icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      hint: "Needs restock",
      Icon: AlertTriangle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Variable Products",
      value: stats.variable,
      hint: "Size / color variants",
      Icon: Boxes,
      iconClass: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, Icon, iconClass }) => (
        <StatCard
          key={label}
          label={label}
          value={value.toLocaleString("en-US")}
          hint={hint}
          iconClassName={iconClass}
          icon={<Icon className="h-[18px] w-[18px]" />}
        />
      ))}
    </div>
  );
}