"use client";

import { Repeat, ShoppingBag, Users, XCircle } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import type { CustomerStats as CustomerStatsData } from "@/types";

export default function CustomerStats({
  stats,
}: {
  stats: CustomerStatsData;
}) {
  const cards = [
    {
      label: "Total Customers",
      value: stats.totalCustomers.toLocaleString("en-US"),
      hint: "Unique buyers",
      Icon: Users,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Repeat Customers",
      value: stats.repeatCustomers.toLocaleString("en-US"),
      hint: "2+ orders placed",
      Icon: Repeat,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Customer Orders",
      value: stats.totalOrders.toLocaleString("en-US"),
      hint: "Recent Woo orders",
      Icon: ShoppingBag,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "With Cancellations",
      value: stats.customersWithCancellations.toLocaleString("en-US"),
      hint: "1+ cancelled orders",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, Icon, iconClass }) => (
        <StatCard
          key={label}
          label={label}
          value={value}
          hint={hint}
          iconClassName={iconClass}
          icon={<Icon className="h-[18px] w-[18px]" />}
        />
      ))}
    </div>
  );
}
