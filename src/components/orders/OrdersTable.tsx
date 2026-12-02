"use client";

import { Button, Checkbox, Chip, Pagination, Table } from "@heroui/react";
import { Eye, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import type { OrderListItem } from "@/types";

type ChipColor = "default" | "accent" | "success" | "warning" | "danger";

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function statusColor(status: string): ChipColor {
  if (status === "completed") {
    return "success";
  }
  if (status === "processing") {
    return "accent";
  }
  if (status === "pending" || status === "on-hold") {
    return "warning";
  }
  if (["cancelled", "refunded", "failed"].includes(status)) {
    return "danger";
  }
  return "default";
}

function pageItems(
  page: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: Array<number | "ellipsis"> = [1];

  if (page > 3) {
    items.push("ellipsis");
  }

  for (
    let number = Math.max(2, page - 1);
    number <= Math.min(totalPages - 1, page + 1);
    number += 1
  ) {
    items.push(number);
  }

  if (page < totalPages - 2) {
    items.push("ellipsis");
  }

  items.push(totalPages);

  return items;
}

interface OrdersTableProps {
  orders: OrderListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  selectedIds: number[];
  onPageChange: (page: number) => void;
  onToggleSelect: (id: number, selected: boolean) => void;
  onToggleAll: (selected: boolean) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function OrdersTable({
  orders,
  currencySymbol,
  loading,
  page,
  perPage,
  totalPages,
  totalResults,
  selectedIds,
  onPageChange,
  onToggleSelect,
  onToggleAll,
  onView,
  onEdit,
  onDelete,
}: OrdersTableProps) {
  const firstItem =
    totalResults === 0 ? 0 : (page - 1) * perPage + 1;
  const lastItem = Math.min(page * perPage, totalResults);
  const selected = new Set(selectedIds);
  const selectedOnPage = orders.filter((order) => selected.has(order.id)).length;
  const allSelected = orders.length > 0 && selectedOnPage === orders.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {orders.length > 0 ? (
        <Table>
          <Table.ScrollContainer>
            <Table.Content
              aria-label="Orders"
              className="min-w-[760px] rounded-none border-0 shadow-none"
            >
              <Table.Header>
                <Table.Column className="w-10">
                  <Checkbox
                    aria-label="Select all orders on this page"
                    isSelected={allSelected}
                    isIndeterminate={someSelected}
                    onChange={onToggleAll}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </Table.Column>
                <Table.Column isRowHeader>Order</Table.Column>
                <Table.Column>Customer</Table.Column>
                <Table.Column>Status</Table.Column>
                <Table.Column className="text-right">Items</Table.Column>
                <Table.Column className="text-right">Total</Table.Column>
                <Table.Column>Date</Table.Column>
                <Table.Column className="text-right">Actions</Table.Column>
              </Table.Header>
              <Table.Body>
                {orders.map((order) => (
                  <Table.Row key={order.id} id={order.id}>
                    <Table.Cell>
                      <Checkbox
                        aria-label={`Select order ${order.number}`}
                        isSelected={selected.has(order.id)}
                        onChange={(isSelected) =>
                          onToggleSelect(order.id, isSelected)
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="font-mono text-xs font-semibold text-indigo-700">
                        #{order.number}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="block max-w-[220px] truncate text-xs font-semibold text-slate-800">
                        {order.customer}
                      </span>
                      <span className="block max-w-[220px] truncate text-[10px] text-slate-400">
                        {order.email || order.phone || order.city || "—"}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip
                        color={statusColor(order.status)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>
                          {order.status.replace(/-/g, " ")}
                        </Chip.Label>
                      </Chip>
                    </Table.Cell>
                    <Table.Cell className="text-right text-xs text-slate-600 tabular-nums">
                      {order.items}
                    </Table.Cell>
                    <Table.Cell className="text-right text-xs font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.total, currencySymbol)}
                    </Table.Cell>
                    <Table.Cell className="text-xs text-slate-500">
                      {order.dateLabel}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={`View order ${order.number}`}
                          onPress={() => onView(order.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={`Edit order ${order.number}`}
                          onPress={() => onEdit(order.id)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="danger-soft"
                          aria-label={`Delete order ${order.number}`}
                          onPress={() => onDelete(order.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      ) : (
        <div className="px-6 py-12 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            {loading ? "Loading orders…" : "No orders in this view"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a wider date range or clear the filters.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] text-slate-500">
          {totalResults > 0
            ? `Showing ${firstItem}–${lastItem} of ${totalResults} orders`
            : "No matching orders"}
        </span>

        {totalPages > 1 && (
          <Pagination size="sm">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  isDisabled={page <= 1 || loading}
                  onPress={() => onPageChange(page - 1)}
                >
                  <Pagination.PreviousIcon />
                  <span>Prev</span>
                </Pagination.Previous>
              </Pagination.Item>

              {pageItems(page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <Pagination.Item key={`ellipsis-${index}`}>
                    <Pagination.Ellipsis />
                  </Pagination.Item>
                ) : (
                  <Pagination.Item key={item}>
                    <Pagination.Link
                      isActive={item === page}
                      isDisabled={loading}
                      onPress={() => onPageChange(item)}
                    >
                      {item}
                    </Pagination.Link>
                  </Pagination.Item>
                ),
              )}

              <Pagination.Item>
                <Pagination.Next
                  isDisabled={page >= totalPages || loading}
                  onPress={() => onPageChange(page + 1)}
                >
                  <span>Next</span>
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        )}
      </div>
    </div>
  );
}
