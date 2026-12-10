"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Checkbox, Chip, SearchField } from "@heroui/react";
import { ArrowLeft, Boxes, PackageCheck, RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";
import StatCard from "@/components/ui/StatCard";
import { restoreProductStocks } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import type { ReturnRestockRow } from "@/types";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ProductReturnRestockView({
  initialRows: initialRowsProp,
  initialQuery = "",
}: {
  initialRows: ReturnRestockRow[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [selectedOrderIds, setSelectedOrderIds] = useState<number[]>([]);
  const [busyId, setBusyId] = useState<number | "bulk" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const needle = query.trim().toLowerCase();
  const initialRows = needle
    ? initialRowsProp.filter(
        (row) =>
          row.orderNumber.toLowerCase().includes(needle) ||
          row.customerName.toLowerCase().includes(needle) ||
          row.items.some((item) => item.name.toLowerCase().includes(needle)),
      )
    : initialRowsProp;

  const totalUnits = initialRows.reduce((sum, row) => sum + row.totalUnits, 0);
  const selectedUnits = initialRows
    .filter((row) => selectedOrderIds.includes(row.orderId))
    .reduce((sum, row) => sum + row.totalUnits, 0);
  const allSelected =
    initialRows.length > 0 && selectedOrderIds.length === initialRows.length;

  const restoreRows = async (rows: ReturnRestockRow[], mode: number | "bulk") => {
    const items = rows.flatMap((row) =>
      row.items.map((item) => ({
        productId: item.productId,
        variationId: item.variationId,
        quantity: item.quantity,
        orderNumber: row.orderNumber,
        orderId: row.orderId,
      })),
    );
    if (items.length === 0) return;

    setBusyId(mode);
    setError("");
    setSuccess("");

    try {
      const payload = await restoreProductStocks(items);

      if (payload.skipped) {
        setError(
          "This return has already been restocked. Stock was not changed.",
        );
      } else if ((payload.failed ?? 0) > 0) {
        setError(
          `Restored ${payload.succeeded ?? 0} item(s), ${payload.failed} failed: ${(payload.errors ?? []).slice(0, 2).join("; ")}`,
        );
      } else {
        setSuccess(
          `Restored stock to WooCommerce for ${payload.succeeded ?? 0} line item(s).`,
        );
      }
      setSelectedOrderIds([]);
      router.refresh();
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Stock could not be restored."),
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Button
            variant="ghost"
            size="sm"
            href="/products"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to inventory
          </Button>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Return restock
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Review cancelled/returned orders and confirm stock restoration to WooCommerce inventory.
          </p>
        </div>

        {selectedOrderIds.length > 0 && (
          <Button
            variant="primary"
            isPending={busyId === "bulk"}
            onClick={() =>
              restoreRows(
                initialRows.filter((row) =>
                  selectedOrderIds.includes(row.orderId),
                ),
                "bulk",
              )
            }
          >
            <PackageCheck className="h-3.5 w-3.5" />
            Bulk restore stock ({selectedOrderIds.length})
          </Button>
        )}
      </div>

      <SearchField
        aria-label="Search return restock"
        className="w-full sm:w-80"
        value={query}
        onChange={setQuery}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Invoice, order, customer, or product…" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Return Orders"
          value={initialRows.length.toLocaleString("en-US")}
          hint="Ready to restock"
          formula="Received parcels awaiting restock plus recent cancelled orders."
          iconClassName="bg-rose-50 text-rose-600"
          icon={<RotateCcw className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Return Units"
          value={totalUnits.toLocaleString("en-US")}
          hint="Units available to restock"
          formula="Sum of line-item quantities across listed returned orders."
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Boxes className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Selected Units"
          value={selectedUnits.toLocaleString("en-US")}
          hint={`${selectedOrderIds.length} order(s) selected`}
          formula="Units in the orders selected for bulk restock."
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<PackageCheck className="h-[18px] w-[18px]" />}
        />
      </div>

      {error && (
        <Card className="soft-inset rounded-2xl border border-rose-200/80 bg-rose-50/80 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      {success && (
        <Card className="soft-inset rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs text-emerald-700 shadow-none">
          {success}
        </Card>
      )}

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        {initialRows.length === 0 ? (
          <p className="p-12 text-center text-xs text-slate-500">
            No cancelled orders found in recent WooCommerce orders.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table
              aria-label="Return restock candidates"
              className="w-full min-w-[720px] text-left text-sm"
            >
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <th className="w-10 px-4 py-3">
                    <Checkbox
                      aria-label="Select all cancelled orders"
                      isSelected={allSelected}
                      onChange={(isSelected) =>
                        setSelectedOrderIds(
                          isSelected
                            ? initialRows.map((row) => row.orderId)
                            : [],
                        )
                      }
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </th>
                  <th className="px-4 py-3 font-bold">Order</th>
                  <th className="px-4 py-3 font-bold">Customer</th>
                  <th className="px-4 py-3 font-bold">Items</th>
                  <th className="px-4 py-3 text-right font-bold">Units</th>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialRows.map((row) => (
                  <tr key={row.orderId} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Checkbox
                        aria-label={`Select order #${row.orderNumber}`}
                        isSelected={selectedOrderIds.includes(row.orderId)}
                        onChange={(isSelected) =>
                          setSelectedOrderIds((current) =>
                            isSelected
                              ? [...current, row.orderId]
                              : current.filter((id) => id !== row.orderId),
                          )
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-indigo-600">
                      #{row.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {row.customerName}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      {row.items
                        .map((item) => `${item.name} × ${item.quantity}`)
                        .join(", ")}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-semibold text-slate-800 tabular-nums">
                      <Chip size="sm" variant="soft">
                        <Chip.Label>{row.totalUnits}</Chip.Label>
                      </Chip>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {formatDate(row.dateCreated)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="secondary"
                          isPending={busyId === row.orderId}
                          aria-label={`Restore stock for order #${row.orderNumber}`}
                          onClick={() => restoreRows([row], row.orderId)}
                        >
                          Restore stock
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
