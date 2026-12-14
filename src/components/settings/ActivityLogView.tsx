"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField, Calendar, DateField, DatePicker } from "@heroui/react";
import { parseDate, type DateValue } from "@internationalized/date";
import { Activity } from "lucide-react";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import FilterSelect from "@/components/ui/FilterSelect";
import { exportActivityCsv } from "@/lib/action/exports";
import TablePagination from "@/components/ui/TablePagination";
import type { ActivityLogItem, OperationsPageData } from "@/types";

const DOMAINS = [
  { value: "all", label: "All pages" },
  { value: "dashboard", label: "Dashboard" },
  { value: "order", label: "Orders" },
  { value: "product", label: "Inventory" },
  { value: "customer", label: "Customers" },
  { value: "courier", label: "Courier" },
  { value: "expense", label: "Accounts" },
  { value: "report", label: "Reports" },
  { value: "employee", label: "Employees" },
  { value: "setting", label: "Settings" },
];

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admin" },
  { value: "employee", label: "Employee" },
  { value: "user", label: "User" },
];

function detailOf(meta: unknown): string {
  if (!meta || typeof meta !== "object" || !("detail" in meta)) return "";
  const detail = (meta as { detail?: unknown }).detail;
  return typeof detail === "string" ? detail : "";
}

function buildQuery(filters: {
  domain: string;
  q: string;
  date: string;
  role: string;
  page: number;
}) {
  const params = new URLSearchParams();
  if (filters.domain !== "all") params.set("domain", filters.domain);
  if (filters.q) params.set("q", filters.q);
  if (filters.date) params.set("date", filters.date);
  if (filters.role !== "all") params.set("role", filters.role);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export default function ActivityLogView({
  initialData,
  stores = [],
}: {
  initialData: OperationsPageData<ActivityLogItem>;
  stores?: Array<{ id: number; name: string }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(String(initialData.filters.q ?? ""));
  const filters = {
    domain: String(initialData.filters.domain ?? "all"),
    q: String(initialData.filters.q ?? ""),
    date: String(initialData.filters.date ?? ""),
    role: String(initialData.filters.role ?? "all"),
    page: initialData.page,
  };

  const storeName = (storeId?: number | null) =>
    storeId
      ? (stores.find((store) => store.id === storeId)?.name ??
        `Store ${storeId}`)
      : "â€”";

  const navigate = (next: {
    domain?: string;
    q?: string;
    date?: string;
    role?: string;
    page?: number;
  }) => {
    const query = buildQuery({
      domain: next.domain ?? filters.domain,
      q: next.q ?? filters.q,
      date: next.date ?? filters.date,
      role: next.role ?? filters.role,
      page: next.page ?? 1,
    });
    startTransition(() => {
      router.push(`/settings/activity${query ? `?${query}` : ""}`);
    });
  };

  const changeDate = (value: DateValue | null) => {
    navigate({ date: value ? value.toString() : "", page: 1 });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Activity log
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Audit trail across all main pages, with actor name and role.
        </p>
        <div className="mt-2">
          <ExportCsvButton
            filename={`activity-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={() => exportActivityCsv({ domain: filters.domain, q: filters.q, date: filters.date, role: filters.role })}
          />
        </div>
      </div>

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <SearchField
            aria-label="Search activity"
            className="w-64"
            value={search}
            onChange={setSearch}
            onSubmit={(value) =>
              navigate({ ...filters, q: value.trim(), page: 1 })
            }
            onClear={() => navigate({ ...filters, q: "", page: 1 })}
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Action, actor, entityâ€¦" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <FilterSelect
            hideLabel
            label="Domain"
            className="ml-auto"
            value={filters.domain}
            options={DOMAINS}
            onChange={(value) =>
              navigate({ domain: value, page: 1 })
            }
          />
          <FilterSelect
            hideLabel
            label="Role"
            value={filters.role}
            options={ROLE_OPTIONS}
            onChange={(value) =>
              navigate({ role: value, page: 1 })
            }
          />
          <DatePicker
            className="w-[180px]"
            aria-label="Filter activity date"
            value={filters.date ? parseDate(filters.date) : null}
            onChange={changeDate}
          >

            <DateField.Group fullWidth>
              <DateField.Input>
                {(segment) => <DateField.Segment segment={segment} />}
              </DateField.Input>
              <DateField.Suffix>
                <DatePicker.Trigger>
                  <DatePicker.TriggerIndicator />
                </DatePicker.Trigger>
              </DateField.Suffix>
            </DateField.Group>
            <DatePicker.Popover>
              <Calendar aria-label="Activity date">
                <Calendar.Header>
                  <Calendar.YearPickerTrigger>
                    <Calendar.YearPickerTriggerHeading />
                    <Calendar.YearPickerTriggerIndicator />
                  </Calendar.YearPickerTrigger>
                  <Calendar.NavButton slot="previous" />
                  <Calendar.NavButton slot="next" />
                </Calendar.Header>
                <Calendar.Grid>
                  <Calendar.GridHeader>
                    {(day) => (
                      <Calendar.HeaderCell>{day}</Calendar.HeaderCell>
                    )}
                  </Calendar.GridHeader>
                  <Calendar.GridBody>
                    {(date) => <Calendar.Cell date={date} />}
                  </Calendar.GridBody>
                </Calendar.Grid>
              </Calendar>
            </DatePicker.Popover>
          </DatePicker>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">When</th>
                <th className="px-4 py-3 font-bold">Store</th>
                <th className="px-4 py-3 font-bold">Actor</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Action</th>
                <th className="px-4 py-3 font-bold">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialData.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {storeName(item.storeId)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <p className="font-semibold text-slate-800">
                      {item.actor || "System"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-600">
                      {item.actorRole || "â€”"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    <p>{item.action.replace(/_/g, " ")}</p>
                    {detailOf(item.meta) && (
                      <p className="mt-0.5 text-[10px] font-normal text-slate-500">
                        {detailOf(item.meta)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.entity || "â€”"}
                    {item.entityId ? ` #${item.entityId}` : ""}
                  </td>
                </tr>
              ))}
              {initialData.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={initialData.page}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          perPage={initialData.perPage}
          loading={isPending}
          itemLabel="entries"
          onPageChange={(page) => navigate({ ...filters, page })}
        />
      </div>
    </div>
  );
}


