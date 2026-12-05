import { Suspense } from "react";
import { connection } from "next/server";
import { Banknote, Receipt, Truck, Wallet } from "lucide-react";
import AccountsRangeTabs from "@/components/accounts/AccountsRangeTabs";
import AccountsSkeleton from "@/components/accounts/AccountsSkeleton";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import { getAccountsData } from "@/lib/api/accounts";
import { formatMoney } from "@/lib/format";

type SearchParams = Promise<{ range?: string | string[] }>;

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const data = await getAccountsData((await searchParams).range);

  const stats = [
    {
      label: "SteadFast Balance",
      value: data.balance !== null ? formatMoney(data.balance, data.currencySymbol) : "—",
      hint: "Current payable",
      formula: "Current balance returned by SteadFast /get_balance.",
      Icon: Wallet,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "COD in Transit",
      value: formatMoney(data.codInTransit, data.currencySymbol),
      hint: "Active parcel states",
      formula: "In review + Delivery processing + COD processing COD amounts.",
      Icon: Truck,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Payouts Received",
      value: formatMoney(data.payoutsTotal, data.currencySymbol),
      hint: "Latest payout page",
      formula: "Sum of amounts from SteadFast /payments.",
      Icon: Banknote,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Payout Count",
      value: data.payouts.length.toLocaleString("en-US"),
      hint: "Rows returned by the API",
      formula: "Number of payout rows on the latest /payments page.",
      Icon: Receipt,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Settlements</h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            SteadFast balance, COD currently in transit, and recent payouts.
          </p>
        </div>
        <AccountsRangeTabs active={data.range.key} basePath="/accounts/settlements" />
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
            formula={stat.formula}
            iconClassName={stat.iconClass}
            icon={<stat.Icon className="h-[18px] w-[18px]" />}
          />
        ))}
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Recent payouts</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            The SteadFast API returns the latest payout page; date filtering is not exposed. Hover a column header for the formula.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-[12px]">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Payment</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Method</th>
                <th className="px-4 py-3 text-right font-bold">
                  <span className="inline-flex items-center gap-1">
                    Parcels
                    <FormulaHint label="Parcels" formula="Number of parcels settled in this payout." />
                  </span>
                </th>
                <th className="px-4 py-3 text-right font-bold">
                  <span className="inline-flex items-center gap-1">
                    Amount
                    <FormulaHint label="Amount" formula="Payout amount returned by SteadFast." />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.payouts.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-[11px] text-indigo-700">{payment.id}</td>
                  <td className="px-4 py-3 text-slate-600">{payment.dateLabel}</td>
                  <td className="px-4 py-3 text-slate-600">{payment.method}</td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{payment.parcels ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatMoney(payment.amount, data.currencySymbol)}
                  </td>
                </tr>
              ))}
              {data.payouts.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No payouts returned.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5 text-[11px] leading-6 text-slate-500">
        <p>Payouts are settlements from SteadFast, not courier charges.</p>
        <p>Courier charges, expenses, and return charges need additional data/API support and are not netted here.</p>
      </div>
    </div>
  );
}

export default function SettlementsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<AccountsSkeleton />}>
      <Content searchParams={props.searchParams} />
    </Suspense>
  );
}