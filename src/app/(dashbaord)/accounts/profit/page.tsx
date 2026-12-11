export const maxDuration = 60;

import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import { Percent, Receipt, TrendingUp, Wallet } from "lucide-react";
import AccountsRangeTabs from "@/components/accounts/AccountsRangeTabs";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import { getAccountsData } from "@/lib/api/accounts";
import { formatMoney } from "@/lib/format";

type SearchParams = Promise<{ range?: string | string[] }>;

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("viewAccounts");
  const data = await getAccountsData((await searchParams).range);

  const stats = [
    {
      label: "Product Revenue",
      value: formatMoney(data.productRevenue, data.currencySymbol),
      hint: data.range.label,
      formula: "Sum of line-item totals for delivered (completed) orders in range.",
      Icon: Wallet,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Known COGS",
      value: formatMoney(data.cogs, data.currencySymbol),
      hint: "Products with cost data",
      formula: "Quantity × product cost for delivered (completed) orders in range.",
      Icon: TrendingUp,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Gross Profit",
      value: formatMoney(data.grossProfit, data.currencySymbol),
      hint: "Revenue ? COGS",
      formula: "Costed product revenue ? known COGS.",
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "COGS Coverage",
      value: `${Math.round(data.coverage * 100)}%`,
      hint: "Known cost share",
      formula: "Costed revenue / total product revenue x 100.",
      Icon: Percent,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Expenses",
      value: formatMoney(data.expensesTotal, data.currencySymbol),
      hint: `${formatMoney(data.returnCharges, data.currencySymbol)} returns`,
      formula: "Sum of expense entries in the selected range.",
      Icon: Receipt,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Net Profit",
      value: formatMoney(data.netProfit, data.currencySymbol),
      hint: "Cash-basis",
      formula:
        "SteadFast payouts + wallet money − refunds − delivered product cost − other expenses (fees already inside net payout).",
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Payouts Received",
      value: formatMoney(data.payoutReceived, data.currencySymbol),
      hint: "Synced payouts",
      formula: "Sum of synced SteadFast payouts in the selected range.",
      Icon: Wallet,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Receivable",
      value: formatMoney(data.receivable, data.currencySymbol),
      hint: "Delivered COD unpaid",
      formula: "Current SteadFast balance owed (already net of courier charges).",
      Icon: Receipt,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Profit</h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Cash-basis profit: payouts and wallet money received, minus refunds,
            delivered product cost and other expenses.
          </p>
        </div>
        <AccountsRangeTabs active={data.range.key} basePath="/accounts/profit" />
      </div>

      {data.missingCostProducts > 0 && (
        <div className="soft-card rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-[11px] text-amber-800">
          {data.missingCostProducts} product(s) have no cost data, so net profit
          may be overstated.{" "}
          {data.productRows
            .filter((row) => !row.costKnown)
            .slice(0, 3)
            .map((row) => row.name)
            .join(", ")}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Product profit</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Scanned {data.ordersScanned} orders{data.ordersTruncated ? " (first 1000 orders only)" : ""}. Hover a column header for the formula.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 text-right font-bold">Qty</th>
                <th className="px-4 py-3 text-right font-bold">Revenue</th>
                <th className="px-4 py-3 text-right font-bold">
                  <span className="inline-flex items-center gap-1">
                    Cost
                    <FormulaHint label="Cost" formula="Quantity x product cost. Blank when cost is missing." />
                  </span>
                </th>
                <th className="px-4 py-3 text-right font-bold">
                  <span className="inline-flex items-center gap-1">
                    Profit
                    <FormulaHint label="Profit" formula="Revenue minus cost. Blank when cost is missing." />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.productRows.map((row) => (
                <tr key={row.productId} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <span className="block max-w-[280px] truncate font-semibold text-slate-800">{row.name}</span>
                    {!row.costKnown && (
                      <span className="mt-0.5 inline-flex rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                        Cost missing
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{row.quantity}</td>
                  <td className="px-4 py-3 text-right text-slate-700 tabular-nums">{formatMoney(row.revenue, data.currencySymbol)}</td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {row.costKnown ? formatMoney(row.cost, data.currencySymbol) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {row.profit !== null ? formatMoney(row.profit, data.currencySymbol) : "—"}
                  </td>
                </tr>
              ))}
              {data.productRows.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No product sales in this range.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Net profit is not shown because expenses, return charges, and courier charges need extra data. Only gross profit is displayed.
      </p>
    </div>
  );
}

export default function ProfitPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content searchParams={props.searchParams} />
    </Suspense>
  );
}