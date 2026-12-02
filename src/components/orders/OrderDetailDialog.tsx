"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Card,
  Checkbox,
  Chip,
  Label,
  Modal,
  Table,
  TextArea,
  TextField,
} from "@heroui/react";
import type { OrderDetail } from "@/types";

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

interface OrderDetailDialogProps {
  open: boolean;
  order: OrderDetail | null;
  loading: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function OrderDetailDialog({
  open,
  order,
  loading,
  onClose,
  onUpdated,
}: OrderDetailDialogProps) {
  const [note, setNote] = useState("");
  const [customerNote, setCustomerNote] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addNote = async (event: FormEvent) => {
    event.preventDefault();

    if (!order || !note.trim()) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/orders/${order.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim(), customerNote }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Note could not be added.");
      }

      setNote("");
      setCustomerNote(false);
      onUpdated();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Note could not be added.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[720px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {order ? `Order #${order.number}` : "Order details"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {order ? order.dateLabel : "Reading order from WooCommerce."}
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !order ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading order…
              </p>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </p>
                    <div className="mt-1">
                      <Chip
                        color={statusColor(order.status)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>
                          {order.status.replace(/-/g, " ")}
                        </Chip.Label>
                      </Chip>
                    </div>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Total
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.total, order.currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Shipping
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.shippingTotal, order.currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Discount
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(order.discountTotal, order.currencySymbol)}
                    </p>
                  </Card>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Customer
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {order.customerName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {order.email || "—"}
                    </p>
                    <p className="text-xs text-slate-500">{order.phone || "—"}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {order.address}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Payment
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {order.paymentMethod}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Subtotal{" "}
                      {formatMoney(order.subtotal, order.currencySymbol)}
                    </p>
                    {order.customerNote && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-600">
                        {order.customerNote}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Items
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <Table>
                      <Table.ScrollContainer>
                        <Table.Content
                          aria-label="Order items"
                          className="min-w-[420px] rounded-none border-0 shadow-none"
                        >
                          <Table.Header>
                            <Table.Column isRowHeader>Product</Table.Column>
                            <Table.Column className="text-right">
                              Qty
                            </Table.Column>
                            <Table.Column className="text-right">
                              Total
                            </Table.Column>
                          </Table.Header>
                          <Table.Body>
                            {order.items.map((item, index) => (
                              <Table.Row key={index} id={index}>
                                <Table.Cell className="text-xs text-slate-700">
                                  {item.name}
                                </Table.Cell>
                                <Table.Cell className="text-right text-xs text-slate-600 tabular-nums">
                                  {item.quantity}
                                </Table.Cell>
                                <Table.Cell className="text-right text-xs font-semibold text-slate-900 tabular-nums">
                                  {formatMoney(
                                    item.total,
                                    order.currencySymbol,
                                  )}
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table.Content>
                      </Table.ScrollContainer>
                    </Table>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Notes
                  </h3>
                  <div className="space-y-2">
                    {order.notes.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-white p-3"
                      >
                        <p className="text-[10px] text-slate-400">
                          {item.dateLabel}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {item.note}
                        </p>
                        {item.customerNote && (
                          <Chip
                            className="mt-1"
                            color="accent"
                            size="sm"
                            variant="soft"
                          >
                            <Chip.Label>Customer note</Chip.Label>
                          </Chip>
                        )}
                      </div>
                    ))}
                    {order.notes.length === 0 && (
                      <p className="text-xs text-slate-500">No notes yet.</p>
                    )}
                  </div>

                  <form id="add-note-form" className="mt-3 space-y-2" onSubmit={addNote}>
                    <TextField
                      name="note"
                      value={note}
                      onChange={setNote}
                    >
                      <Label>Add a note</Label>
                      <TextArea rows={2} placeholder="Add an internal note…" />
                    </TextField>
                    <div className="flex items-center justify-between gap-3">
                      <Checkbox
                        name="customerNote"
                        isSelected={customerNote}
                        onChange={setCustomerNote}
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          Send to customer
                        </Checkbox.Content>
                      </Checkbox>
                      <Button
                        type="submit"
                        form="add-note-form"
                        variant="secondary"
                        size="sm"
                        isPending={saving}
                        isDisabled={!note.trim()}
                      >
                        Add note
                      </Button>
                    </div>
                    {error && (
                      <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                        {error}
                      </Card>
                    )}
                  </form>
                </div>
              </div>
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
