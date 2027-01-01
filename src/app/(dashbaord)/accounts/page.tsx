export const maxDuration = 60;

import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import Link from "next/link";
import {
  PackageCheck,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import AccountsRangeTabs from "@/components/accounts/AccountsRangeTabs";
import AccountsOverviewExportButton from "@/components/accounts/AccountsOverviewExportButton";
import MonthlyRevenueChart from "@/components/accounts/MonthlyRevenueChart";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import { getAccountsData } from "@/lib/api/accounts";
import { formatLastSynced } from "@/lib/courier-status";
import { formatMoney } from "@/lib/format";
import type { AccountsData } from "@/types";

type SearchParams = Promise<{ range?: string | string[] }>;

async function AccountsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("viewAccounts");
  const params = await searchParams;
  const data: AccountsData = await getAccountsData(params.range);

  const stats = [
    {
      label: "Order Revenue",
      value: formatMoney(data.revenue, data.currencySymbol),
      hint: data.range.label,
      formula: "Selected store: delivered (completed) order total in range minus refunds.",
      Icon: Wallet,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Orders",
      value: data.orders.toLocaleString("en-US"),
      hint: data.range.label,
      formula: "Delivered (completed) orders in range.",
      Icon: ShoppingBag,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Average Order",
      value: formatMoney(data.averageOrderValue, data.currencySymbol),
      hint: "Per order",
      formula: "Revenue / Orders.",
      Icon: TrendingUp,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Gross Profit",
      value: formatMoney(data.grossProfit, data.currencySymbol),
      hint: `${Math.round(data.coverage * 100)}% COGS coverage`,
      formula: "Selected store: costed product revenue minus known COGS. Products without cost data are excluded.",
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Net Profit",
      value: formatMoney(data.netProfit, data.currencySymbol),
      hint: "Selected store",
      formula:
        "Selected store: delivered revenue (net refunds) − delivered product cost − other expenses. Excludes shared SteadFast payouts/courier fees (shown as All stores).",
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Expenses",
      value: formatMoney(data.expensesTotal, data.currencySymbol),
      hint: `${formatMoney(data.returnCharges, data.currencySymbol)} returns`,
      formula: "Selected store: sum of expense entries in the selected range; return charges are the Return category.",
      Icon: Receipt,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "COD in Transit",
      value: formatMoney(data.codInTransit, data.currencySymbol),
      hint: data.storeName || "Selected store",
      formula:
        "Selected store: In review + Delivery processing + COD processing + Hold + Exceptional COD from CourierBooking.",
      Icon: PackageCheck,
      iconClass: "bg-sky-50 text-sky-600",
    },
    ...(data.balance !== null
      ? [
          {
            label: "SteadFast Balance",
            value: formatMoney(data.balance, data.currencySymbol),
            hint: "Steadfast account (all stores)",
            formula:
              "Account-wide balance returned by SteadFast /get_balance (admin only).",
            Icon: Truck,
            iconClass: "bg-amber-50 text-amber-600",
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Accounts{data.storeName ? ` · ${data.storeName}` : ""}
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce revenue, COGS profit, and SteadFast settlement position · {formatLastSynced(data.lastSyncedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AccountsOverviewExportButton range={data.range.key} />
          <AccountsRangeTabs active={data.range.key} basePath="/accounts" />
        </div>
      </div>

      {data.warnings.length > 0 && (
        <div className="soft-card rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[11px] text-amber-800">
          {data.warnings.join(" ")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            hint={stat.hint}
            formula={stat.formula}
            iconClassName={stat.iconClass}
            icon={<stat.Icon className="h-[18px] w-[18px]" />}
          />
        ))}
      </div>

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">Revenue trend</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Monthly product revenue
          </p>
        </div>
        <MonthlyRevenueChart
          data={data.monthly}
          currencySymbol={data.currencySymbol}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 xl:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Monthly performance</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Product revenue, known COGS, and profit. Hover a column header for the formula.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[12px]">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Month</th>
                  <th className="px-4 py-3 text-right font-bold">Orders</th>
                  <th className="px-4 py-3 text-right font-bold">
                    <span className="inline-flex items-center gap-1">
                      Revenue
                      <FormulaHint label="Revenue" formula="Sum of line-item totals for the month." />
                    </span>
                  </th>
                  <th className="px-4 py-3 text-right font-bold">
                    <span className="inline-flex items-center gap-1">
                      COGS
                      <FormulaHint label="COGS" formula="Sum(quantity x product cost) for products with cost data." />
                    </span>
                  </th>
                  <th className="px-4 py-3 text-right font-bold">
                    <span className="inline-flex items-center gap-1">
                      Profit
                      <FormulaHint label="Profit" formula="Costed revenue minus COGS." />
                    </span>
                  </th>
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
              {
                label: "Order revenue",
                value: formatMoney(data.revenue, data.currencySymbol),
                formula: "Selected store: net revenue (delivered order total − refunds) for the month.",
              },
              {
                label: "Product revenue",
                value: formatMoney(data.productRevenue, data.currencySymbol),
                formula: "Sum of product line-item totals for the month.",
              },
              {
                label: "Known COGS",
                value: formatMoney(data.cogs, data.currencySymbol),
                formula: "Σ(quantity × product cost) for delivered orders with cost data.",
              },
              {
                label: "Gross profit",
                value: formatMoney(data.grossProfit, data.currencySymbol),
                formula: "Selected store: costed product revenue − known COGS.",
              },
              {
                label: "COD in transit",
                value: formatMoney(data.codInTransit, data.currencySymbol),
                formula: "Selected store: In review + Delivery processing + COD processing + Hold + Exceptional COD.",
              },
              {
                label: "Payouts received",
                value: formatMoney(data.payoutsTotal, data.currencySymbol),
                formula: "Selected store: sum of this store's mapped parcel COD in settled payouts.",
              },
              {
                label: "COGS coverage",
                value: `${Math.round(data.coverage * 100)}%`,
                formula: "Costed revenue ÷ total product revenue × 100.",
              },
            ].map(({ label, value, formula }) => (
              <div key={label} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                <span className="flex items-center gap-1 text-slate-500">
                  {label}
                  <FormulaHint label={label} formula={formula} />
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { href: "/accounts/expenses", label: "Expenses", copy: "Expense entries and return charges", Icon: Receipt },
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
    <Suspense fallback={<DashboardLoading />}>
      <AccountsContent searchParams={props.searchParams} />
    </Suspense>
  );
}