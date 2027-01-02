"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, Modal, SearchField, TextField } from "@heroui/react";
import { ClipboardList, RefreshCw, UserPlus } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportCustomersCsv } from "@/lib/action/exports";
import FilterSelect from "@/components/ui/FilterSelect";
import CustomerStats from "./CustomerStats";
import CustomersTable from "./CustomersTable";
import { bulkAssignCustomers } from "@/lib/action/customers";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  CustomerFilterKey,
  CustomerListItem,
  CustomerListFilters,
  CustomerSortKey,
  CustomersPageData,
} from "@/types";

const FILTER_OPTIONS = [
  { value: "all", label: "All customers" },
  { value: "repeat", label: "Repeat buyers" },
  { value: "cancelled", label: "Cancellations" },
  { value: "single", label: "Single order" },
];

const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "orders-desc", label: "Most orders" },
  { value: "spent-desc", label: "Highest spent" },
  { value: "cancelled-desc", label: "Most cancelled" },
];

function buildQuery(filters: CustomerListFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.filter !== "all") params.set("filter", filters.filter);
  if (filters.sort !== "recent") params.set("sort", filters.sort);
  return params.toString();
}

export default function CustomersView({
  initialData,
  employees = [],
}: {
  initialData: CustomersPageData;
  employees?: Array<{ id: string; name: string; permitted?: boolean }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(initialData.filters.q);
  const filters = initialData.filters;

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignSingle, setAssignSingle] = useState<CustomerListItem | null>(
    null,
  );
  const [assigneeId, setAssigneeId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [assigning, setAssigning] = useState(false);

  const navigate = (next: CustomerListFilters) => {
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/customers${query ? `?${query}` : ""}`);
    });
  };

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (ids: string[]) => {
    setSelected((current) => {
      const all = ids.length > 0 && ids.every((id) => current.has(id));
      return all ? new Set<string>() : new Set(ids);
    });
  };

  const openAssign = (customer: CustomerListItem | null) => {
    setAssignSingle(customer);
    setAssigneeId("");
    setAssignNote("");
    setAssignOpen(true);
  };

  const submitAssign = async () => {
    if (!assigneeId) {
      toast.error("Select an employee.");
      return;
    }
    const employee = employees.find((item) => item.id === assigneeId);
    if (employee?.permitted === false) {
      toast.error("This employee has no access to the selected store.");
      return;
    }
    const items =
      assignSingle !== null
        ? [
            {
              customerKey: assignSingle.id,
              customerName: assignSingle.name,
            },
          ]
        : initialData.customers
            .filter((customer) => selected.has(customer.id))
            .map((customer) => ({
              customerKey: customer.id,
              customerName: customer.name,
            }));

    if (items.length === 0) {
      toast.error("Select at least one customer.");
      return;
    }

    setAssigning(true);
    try {
      const results = await bulkAssignCustomers({
        items,
        assigneeId,
        assigneeName: employee?.name,
        note: assignNote.trim() || undefined,
      });
      const ok = results.filter((row) => row.ok).length;
      const failed = results.length - ok;
      if (ok > 0) toast.success(`${ok} customer(s) assigned.`);
      if (failed > 0) toast.error(`${failed} assignment(s) failed.`);
      setAssignOpen(false);
      setSelected(new Set());
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Assignment failed."));
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Customers
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce customer directory · {initialData.totalResults} in this view
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportCsvButton
            filename={`customers-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={() =>
              exportCustomersCsv({
                q: filters.q,
                filter: filters.filter,
                sort: filters.sort,
              })
            }
          />
          <Button variant="accentSoft" href="/employees/tasks">
            <ClipboardList />
            All customer tasks
          </Button>
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => startTransition(() => router.refresh())}
          >
            <RefreshCw className={isPending ? "animate-spin" : undefined} />
            {isPending ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </div>

      {initialData.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {initialData.warnings.join(" ")}
        </div>
      )}

      <CustomerStats stats={initialData.stats} />

      <section className="space-y-3" aria-labelledby="all-customers-heading">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-indigo-500" />
          <h2
            id="all-customers-heading"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
          >
            All Customers
          </h2>
        </div>

        {selected.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-2">
            <p className="text-xs font-semibold text-indigo-700">
              {selected.size} customer(s) selected
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openAssign(null)}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Assign selected
            </Button>
          </div>
        )}

        <CustomersTable
          customers={initialData.customers}
          currencySymbol={initialData.currencySymbol}
          loading={isPending}
          page={initialData.page}
          perPage={initialData.perPage}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          onPageChange={(page) => navigate({ ...filters, page })}
          onView={(id) => router.push(`/customers/${encodeURIComponent(id)}`)}
          selected={selected}
          onToggle={toggle}
          onToggleAll={toggleAll}
          onAssign={(customer) => openAssign(customer)}
          toolbar={
            <>
              <SearchField
                aria-label="Search customers"
                className="w-full lg:max-w-xs"
                value={search}
                onChange={setSearch}
                onSubmit={(value) =>
                  navigate({ ...filters, q: value.trim(), page: 1 })
                }
                onClear={() => navigate({ ...filters, q: "", page: 1 })}
              >
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder="Name, phone, email, city…" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>

              <div className="flex flex-wrap items-center gap-2">
                <FilterSelect
                  hideLabel
                  label="Filter customers"
                  className="w-full sm:w-[160px]"
                  value={filters.filter}
                  options={FILTER_OPTIONS}
                  onChange={(value) =>
                    navigate({
                      ...filters,
                      filter: value as CustomerFilterKey,
                      page: 1,
                    })
                  }
                />

                <FilterSelect
                  hideLabel
                  label="Sort customers"
                  className="w-full sm:w-[170px]"
                  value={filters.sort}
                  options={SORT_OPTIONS}
                  onChange={(value) =>
                    navigate({
                      ...filters,
                      sort: value as CustomerSortKey,
                      page: 1,
                    })
                  }
                />
              </div>
            </>
          }
        />
      </section>

      <Modal.Backdrop
        isOpen={assignOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setAssignOpen(false);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[460px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>
                Assign {assignSingle ? "customer" : "selected customers"}
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <div className="space-y-3">
                <FilterSelect
                  label="Employee"
                  className="w-full"
                  value={assigneeId}
                  options={[
                    { value: "", label: "Select employee" },
                    ...employees.map((employee) => ({
                      value: employee.id,
                      label:
                        employee.permitted === false
                          ? `${employee.name} — not permitted`
                          : employee.name,
                      disabled: employee.permitted === false,
                    })),
                  ]}
                  onChange={setAssigneeId}
                />
                <TextField
                  name="assignNote"
                  value={assignNote}
                  onChange={setAssignNote}
                >
                  <Label>Note</Label>
                  <Input placeholder="Note for the employee" />
                </TextField>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="tertiary"
                onClick={() => setAssignOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                isPending={assigning}
                onClick={submitAssign}
              >
                Assign
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}

