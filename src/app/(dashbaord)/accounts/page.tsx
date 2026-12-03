import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  BarChart3,
  Percent,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import AccountsRangeTabs from "@/components/accounts/AccountsRangeTabs";
import AccountsSkeleton from "@/components/accounts/AccountsSkeleton";
import StatCard from "@/components/ui/StatCard";
import { getAccountsData } from "@/lib/accounts";
import { formatMoney } from "@/lib/format";
import type { AccountsData } from "@/types";

type SearchParams = Promise<{ range?: string | string[] }>;

async function AccountsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const data: AccountsData = await getAccountsData(params.range);

  const stats = [
    {
      label: "Order Revenue",
      value: formatMoney(data.revenue, data.currencySymbol),
      hint: data.range.label,
      Icon: Wallet,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Gross Profit",
      value: formatMoney(data.grossProfit, data.currencySymbol),
      hint: `${Math.round(data.coverage * 100)}% COGS coverage`,
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Estimated Net",
      value: formatMoney(data.estimatedNetProfit, data.currencySymbol),
      hint: "Before expenses & courier charge",
      Icon: Percent,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "SteadFast Balance",
      value:
        data.balance !== null
          ? formatMoney(data.balance, data.currencySymbol)
          : "—",
      hint: "Current payable",
      Icon: Truck,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Accounts
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce revenue, COGS profit, and SteadFast settlement position.
          </p>
        </div>
        <AccountsRangeTabs active={data.range.key} basePath="/accounts" />
      </div>

      {data.warnings.length > 0 && (
        <div className="soft-card rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[11px] text-amber-800">
          {data.warnings.join(" ")}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            hint={stat.hint}
            iconClassName={stat.iconClass}
            icon={<stat.Icon className="h-[18px] w-[18px]" />}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 xl:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Monthly performance</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Product revenue, known COGS, and profit
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[12px]">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Month</th>
                  <th className="px-4 py-3 text-right font-bold">Orders</th>
                  <th className="px-4 py-3 text-right font-bold">Revenue</th>
                  <th className="px-4 py-3 text-right font-bold">COGS</th>
                  <th className="px-4 py-3 text-right font-bold">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.monthly.map((month) => (
                  <tr key={month.key} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-800">{month.label}</td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{month.orders}</td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {formatMoney(month.revenue, data.currencySymbol)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                      {formatMoney(month.cost, data.currencySymbol)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                      {formatMoney(month.profit, data.currencySymbol)}
                    </td>
                  </tr>
                ))}
                {data.monthly.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No orders in this range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <h2 className="text-sm font-bold text-slate-900">Breakdown</h2>
          <div className="mt-3 space-y-2.5 text-[12px]">
            {[
              ["Order revenue", formatMoney(data.revenue, data.currencySymbol)],
              ["Product revenue", formatMoney(data.productRevenue, data.currencySymbol)],
              ["Known COGS", formatMoney(data.cogs, data.currencySymbol)],
              ["Gross profit", formatMoney(data.grossProfit, data.currencySymbol)],
              ["COD in transit", formatMoney(data.codInTransit, data.currencySymbol)],
              ["Payouts received", formatMoney(data.payoutsTotal, data.currencySymbol)],
              ["COGS coverage", `${Math.round(data.coverage * 100)}%`],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                <span className="text-slate-500">{label}</span>
                <span className="font-semibold text-slate-900 tabular-nums">{value}</span>
              </div>
            ))}
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-5 text-amber-800">
              Expenses and return charges need a database and are not included yet.
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { href: "/accounts/revenue", label: "Revenue", copy: "Sales trend by month", Icon: BarChart3 },
          { href: "/accounts/profit", label: "Profit", copy: "COGS coverage and product profit", Icon: TrendingUp },
          { href: "/accounts/settlements", label: "Settlements", copy: "Balance, COD in transit, payouts", Icon: Truck },
        ].map(({ href, label, copy, Icon }) => (
          <Link key={href} href={href} className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4 hover:text-indigo-600">
            <Icon className="h-4 w-4 text-indigo-600" />
            <p className="mt-2 text-sm font-bold text-slate-900">{label}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{copy}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function AccountsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<AccountsSkeleton />}>
      <AccountsContent searchParams={props.searchParams} />
    </Suspense>
  );
}