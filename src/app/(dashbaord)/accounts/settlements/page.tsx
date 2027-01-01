export const maxDuration = 60;

import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import { Banknote, Receipt, Truck, Wallet } from "lucide-react";
import AccountsRangeTabs from "@/components/accounts/AccountsRangeTabs";
import AccountsExportButton from "@/components/accounts/AccountsExportButton";
import DashboardLoading from "@/components/ui/DashboardLoading";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import {
  getAccountsData,
  getPaymentDetail,
} from "@/lib/api/accounts";
import {
  courierStatusBadgeClass,
  formatCourierStatusLabel,
  formatLastSynced,
} from "@/lib/courier-status";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";

type SearchParams = Promise<{
  range?: string | string[];
  page?: string | string[];
  payment?: string | string[];
}>;

const PAYMENTS_PAGE_SIZE = 10;

function firstValue(value?: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("viewAccounts");
  const params = await searchParams;
  const rangeParam = params.range;
  const pageValue = Number(firstValue(params.page));
  const paymentsPage =
    Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const paymentParam = firstValue(params.payment).trim();

  const data = await getAccountsData(rangeParam, params.page);

  let paymentDetail = null;
  let paymentError = "";

  if (paymentParam) {
    try {
      paymentDetail = await getPaymentDetail(paymentParam);
    } catch (error) {
      paymentError = getErrorMessage(
        error,
        "Payment details could not be loaded.",
      );
    }
  }

  const stats = [
    ...(data.balance !== null
      ? [
          {
            label: "SteadFast Balance",
            value: formatMoney(data.balance, data.currencySymbol),
            hint: "Steadfast account (all stores)",
            formula:
              "Account-wide balance returned by SteadFast /get_balance (admin only).",
            Icon: Wallet,
            iconClass: "bg-emerald-50 text-emerald-600",
          },
        ]
      : []),
    {
      label: "COD in Transit",
      value: formatMoney(data.codInTransit, data.currencySymbol),
      hint: data.storeName || "Selected store",
      formula:
        "Selected store: In review + Delivery processing + COD processing + Hold + Exceptional COD from CourierBooking.",
      Icon: Truck,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Payouts Received",
      value: formatMoney(data.payoutsTotal, data.currencySymbol),
      hint: data.storeName || "Selected store",
      formula:
        "Selected store: sum of this store's mapped parcel COD in settled payouts in the selected range.",
      Icon: Banknote,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Payout Count",
      value: (data.payoutsCount ?? data.payouts.length).toLocaleString("en-US"),
      hint: `Page ${data.payoutsPage ?? paymentsPage} of ${data.payoutsTotalPages ?? 1}`,
      formula: "Number of payouts containing parcels from this store in the selected range.",
      Icon: Receipt,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  const detailHref = (paymentId: string) => {
    const query = new URLSearchParams({ range: data.range.key });
    if (paymentsPage > 1) query.set("page", String(paymentsPage));
    query.set("payment", paymentId);
    return `/accounts/settlements?${query.toString()}`;
  };

  const backHref = (() => {
    const query = new URLSearchParams({ range: data.range.key });
    if (paymentsPage > 1) query.set("page", String(paymentsPage));
    return `/accounts/settlements?${query.toString()}`;
  })();

  const pageHref = (targetPage: number) => {
    const query = new URLSearchParams({ range: data.range.key });
    if (targetPage > 1) query.set("page", String(targetPage));
    return `/accounts/settlements?${query.toString()}`;
  };

  const currentPage = data.payoutsPage ?? paymentsPage;
  const totalPages = data.payoutsTotalPages ?? 1;
  const hasPreviousPage = currentPage > 1;
  const hasNextPage =
    data.payoutsTotalPages !== undefined
      ? currentPage < totalPages
      : data.payouts.length >= PAYMENTS_PAGE_SIZE;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Settlements{data.storeName ? ` · ${data.storeName}` : ""}
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Store-mapped payouts and COD in transit · {formatLastSynced(data.lastSyncedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AccountsExportButton range={data.range.key} />
          <AccountsRangeTabs
            active={data.range.key}
            basePath="/accounts/settlements"
          />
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

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Payouts</h2>
          <p className="mt-0.5 text-[10px] text-slate-500">
            {data.storeName || "Selected store"} parcel count and COD beside account payout total
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[12px]">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Payment</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Method</th>
                <th className="px-4 py-3 text-right font-bold">Store Parcels</th>
                <th className="px-4 py-3 text-right font-bold">Store COD</th>
                <th className="px-4 py-3 text-right font-bold">
                  <span className="inline-flex items-center gap-1">
                    Account Total
                    <FormulaHint
                      label="Account Total"
                      formula="Total payout amount from SteadFast (all stores combined)."
                    />
                  </span>
                </th>
                <th className="px-4 py-3 text-right font-bold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.payouts.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-[11px] text-indigo-700">
                    {payment.id}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {payment.dateLabel}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {payment.method}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                    {(payment.storeParcels ?? payment.parcels ?? 0).toLocaleString("en-US")}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(payment.storeCod ?? 0, data.currencySymbol)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {formatMoney(payment.amount, data.currencySymbol)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={detailHref(payment.id)}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {data.payouts.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No payouts mapped to this store in the selected range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-3">
            {hasPreviousPage && (
              <Link
                href={pageHref(currentPage - 1)}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Previous
              </Link>
            )}
            {hasNextPage && (
              <Link
                href={pageHref(currentPage + 1)}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </div>

      {paymentParam && (
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Payment {paymentDetail?.id ?? paymentParam}
              </h2>
              {paymentDetail ? (
                <p className="mt-1 text-[11px] text-slate-500">
                  {formatMoney(paymentDetail.amount, data.currencySymbol)} ·{" "}
                  {paymentDetail.method} · {paymentDetail.status} ·{" "}
                  {paymentDetail.dateLabel}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Settled parcels for this payout.
                </p>
              )}
            </div>
            <Link
              href={backHref}
              className="text-[11px] font-semibold text-indigo-600 hover:underline"
            >
              Back to payouts
            </Link>
          </div>

          {paymentError ? (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700">
              {paymentError}
            </div>
          ) : paymentDetail ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-[12px]">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Consignment</th>
                    <th className="px-4 py-3 font-bold">Invoice</th>
                    <th className="px-4 py-3 font-bold">Tracking</th>
                    <th className="px-4 py-3 text-right font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paymentDetail.parcels.map((parcel, index) => (
                    <tr
                      key={`${parcel.consignmentId}-${parcel.invoice}-${index}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                        {parcel.consignmentId || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {parcel.invoice || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        {parcel.trackingCode || "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                        {formatMoney(parcel.amount, data.currencySymbol)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${courierStatusBadgeClass(parcel.status)}`}
                        >
                          {formatCourierStatusLabel(parcel.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {paymentDetail.parcels.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No settled parcels returned.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      )}

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5 text-[11px] leading-6 text-slate-500">
        <p>Payouts are settlements from SteadFast, not courier charges.</p>
        <p>
          Courier charges, expenses, and return charges need additional
          data/API support and are not netted here.
        </p>
      </div>
    </div>
  );
}

export default function SettlementsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content searchParams={props.searchParams} />
    </Suspense>
  );
}
