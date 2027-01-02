"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@heroui/react";
import { Eye, UserPlus, Users } from "lucide-react";
import Button from "@/components/ui/Button";
import TablePagination from "@/components/ui/TablePagination";
import { formatMoney } from "@/lib/format";
import type { CustomerListItem } from "@/types";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface CustomersTableProps {
  customers: CustomerListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  onPageChange: (page: number) => void;
  onView: (id: string) => void;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[]) => void;
  onAssign: (customer: CustomerListItem) => void;
  toolbar?: ReactNode;
}

export default function CustomersTable({
  customers,
  currencySymbol,
  loading,
  page,
  perPage,
  totalPages,
  totalResults,
  onPageChange,
  onView,
  selected,
  onToggle,
  onToggleAll,
  onAssign,
  toolbar,
}: CustomersTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      {toolbar && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          {toolbar}
        </div>
      )}
      {customers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="w-10 px-3 py-3">
                  <Checkbox
                    aria-label="Select all customers"
                    isSelected={
                      customers.length > 0 &&
                      customers.every((customer) => selected.has(customer.id))
                    }
                    onChange={() => onToggleAll(customers.map((c) => c.id))}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </th>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Phone</th>
                <th className="px-4 py-3 text-right font-bold">Orders</th>
                <th className="px-4 py-3 text-right font-bold">Cancelled</th>
                <th className="px-4 py-3 text-right font-bold">Total Spent</th>
                <th className="px-4 py-3 font-bold">Last Order</th>
                <th className="px-4 py-3 font-bold">Assigned to</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3">
                    <Checkbox
                      aria-label={`Select ${customer.name}`}
                      isSelected={selected.has(customer.id)}
                      onChange={() => onToggle(customer.id)}
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-slate-800">
                      {customer.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {customer.email || customer.city || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {customer.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-semibold text-slate-800 tabular-nums">
                    {customer.ordersCount}
                  </td>
                  <td className="px-4 py-3 text-right text-xs tabular-nums">
                    {customer.cancelledCount > 0 ? (
                      <span className="inline-flex rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                        {customer.cancelledCount}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-semibold text-slate-800 tabular-nums">
                    {formatMoney(customer.totalSpent, currencySymbol)}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-slate-500">
                    {formatDate(customer.lastOrderDate)}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-slate-600">
                    {customer.assigneeName || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        isIconOnly
                        variant="tertiary"
                        aria-label={`Assign ${customer.name}`}
                        onClick={() => onAssign(customer)}
                      >
                        <UserPlus className="h-4 w-4" />
                      </Button>
                      <Button
                        isIconOnly
                        variant="tertiary"
                        aria-label={`View ${customer.name}`}
                        onClick={() => onView(customer.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
            <Users className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            {loading ? "Loading customers…" : "No customers found"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing the search query to see all customers.
          </p>
        </div>
      )}

      <TablePagination
        page={page}
        perPage={perPage}
        totalPages={totalPages}
        totalResults={totalResults}
        itemLabel="customers"
        loading={loading}
        onPageChange={onPageChange}
      />
    </div>
  );
}
