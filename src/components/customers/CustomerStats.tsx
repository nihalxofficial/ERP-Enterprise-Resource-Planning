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
      formula: "Unique customers merged by phone number or email from WooCommerce orders.",
      Icon: Users,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Repeat Customers",
      value: stats.repeatCustomers.toLocaleString("en-US"),
      hint: "2+ orders placed",
      formula: "Customers who have placed 2 or more orders.",
      Icon: Repeat,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Customer Orders",
      value: stats.totalOrders.toLocaleString("en-US"),
      hint: "Recent Woo orders",
      formula: "Total orders across all listed customers.",
      Icon: ShoppingBag,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Cancellations",
      value: stats.customersWithCancellations.toLocaleString("en-US"),
      hint: "1+ cancelled orders",
      formula: "Customers who have at least 1 cancelled order.",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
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
