"use client";

import { Clock, PackageCheck, RotateCcw, Truck, Wallet } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import { formatMoney } from "@/lib/format";
import type { SteadfastParcelStates } from "@/types";

export default function CourierStats({
  balance,
  states,
  currencySymbol,
}: {
  balance: number | null;
  states: SteadfastParcelStates;
  currencySymbol: string;
}) {
  const cards = [
    {
      label: "SteadFast Balance",
      value:
        balance !== null ? formatMoney(balance, currencySymbol) : "—",
      hint: "Current payable",
      formula: "Current withdrawable COD balance from SteadFast /get_balance.",
      Icon: Wallet,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "In Review",
      value: states.in_review.count.toLocaleString("en-US"),
      hint: formatMoney(states.in_review.cod_amount, currencySymbol),
      formula: "Newly booked parcels awaiting SteadFast hub approval.",
      Icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Delivery Processing",
      value: states.delivery_processing.count.toLocaleString("en-US"),
      hint: formatMoney(states.delivery_processing.cod_amount, currencySymbol),
      formula: "Parcels currently assigned to riders for delivery.",
      Icon: Truck,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "COD Processing",
      value: states.cod_processing.count.toLocaleString("en-US"),
      hint: formatMoney(states.cod_processing.cod_amount, currencySymbol),
      formula: "Delivered parcels whose COD amount is being settled.",
      Icon: PackageCheck,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Return Requests",
      value: states.return_requests.count.toLocaleString("en-US"),
      hint: "Active return queue",
      formula: "Parcels with active pre-delivery return requests.",
      Icon: RotateCcw,
      iconClass: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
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
