"use client";

import { useState } from "react";
import { Input, Label, Modal, TextField } from "@heroui/react";
import { PackagePen, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import {
  adjustProductStock,
  saveProductCost,
} from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import { formatMoney } from "@/lib/format";
import { normalizeSize } from "@/lib/size";
import type { ProductSizeStock } from "@/types";

interface EditableStockRow {
  id: string;
  size: string;
  stock: string;
  originalSize: string;
  originalStock: number;
  isNew: boolean;
}

let newRowCounter = 0;

function nextRowId(): string {
  newRowCounter += 1;
  return `new-${Date.now()}-${newRowCounter}`;
}

function createInitialRows(
  initialRows: ProductSizeStock[],
  currentStock: number,
): EditableStockRow[] {
  if (initialRows.length > 0) {
    return initialRows.map((row, index) => {
      const stock = Math.trunc(row.stock);
      return {
        id: `existing-${row.size || "unsized"}-${index}`,
        size: row.size,
        stock: String(stock),
        originalSize: row.size,
        originalStock: stock,
        isNew: false,
      };
    });
  }
  const stock = Math.trunc(currentStock);
  return [
    {
      id: "existing-unsized",
      size: "",
      stock: String(stock),
      originalSize: "",
      originalStock: stock,
      isNew: false,
    },
  ];
}

export default function ProductInventoryDialog({
  productId,
  productName,
  currentStock,
  initialRows,
  initialCost,
  currencySymbol,
  canEditStock,
  canEditCost,
  onClose,
  onSaved,
}: {
  productId: number;
  productName: string;
  currentStock: number;
  initialRows: ProductSizeStock[];
  initialCost: number;
  currencySymbol: string;
  canEditStock: boolean;
  canEditCost: boolean;
  onClose: () => void;
  onSaved: (rows: ProductSizeStock[], cost: number) => void;
}) {
  const [cost, setCost] = useState(String(initialCost ?? 0));
  const [rows, setRows] = useState<EditableStockRow[]>(() =>
    createInitialRows(initialRows, currentStock),
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const currentTotalStock =
    initialRows.length > 0
      ? initialRows.reduce((sum, row) => sum + row.stock, 0)
      : currentStock;
  const hasLegacyUnsizedStock = rows.some(
    (row) => row.size.trim() === "" && Number(row.stock) !== 0,
  );
  const hasRealSizeRows = rows.some((row) => row.size.trim() !== "");

  const costNumber = Number(cost);
  const costValid =
    !canEditCost ||
    (cost.trim() !== "" && Number.isFinite(costNumber) && costNumber >= 0);

  const updateRow = (
    id: string,
    patch: Partial<Pick<EditableStockRow, "size" | "stock">>,
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    if (formError) setFormError("");
  };

  const addSizeRow = () => {
    if (!canEditStock) return;
    setRows((prev) => [
      ...prev,
      {
        id: nextRowId(),
        size: "",
        stock: "10",
        originalSize: "",
        originalStock: 10,
        isNew: true,
      },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const submit = async () => {
    if (!canEditStock && !canEditCost) return;
    setFormError("");

    if (canEditCost && !costValid) {
      const message = "Enter a valid unit cost of 0 or more.";
      setFormError(message);
      toast.error(message);
      return;
    }

    const parsedRows: Array<{
      size: string;
      stock: number;
      originalSize: string;
      originalStock: number;
      isNew: boolean;
    }> = [];

    if (canEditStock) {
      const seen = new Set<string>();
      for (const row of rows) {
        const size = normalizeSize(row.size);
        const quantity = Number(row.stock);
        if (row.isNew && !size) {
          const message = "Enter a size name for every new stock row.";
          setFormError(message);
          toast.error(message);
          return;
        }
        if (
          row.stock.trim() === "" ||
          !Number.isFinite(quantity) ||
          !Number.isInteger(quantity)
        ) {
          const message = `Enter a valid whole-number stock quantity for ${
            size || "the default row"
          }.`;
          setFormError(message);
          toast.error(message);
          return;
        }
        const key = size.toLowerCase();
        if (seen.has(key)) {
          const message = `Size "${size || "Default"}" is listed more than once.`;
          setFormError(message);
          toast.error(message);
          return;
        }
        seen.add(key);
        parsedRows.push({
          size,
          stock: quantity,
          originalSize: row.originalSize,
          originalStock: row.originalStock,
          isNew: row.isNew,
        });
      }

      const hasRealSizes = parsedRows.some((row) => row.size !== "");
      const legacyRow = parsedRows.find((row) => row.size === "");
      if (hasRealSizes && legacyRow && legacyRow.stock !== 0) {
        const message =
          "This product has legacy unsized stock. Split it across the size rows and set the unsized row to 0 before saving.";
        setFormError(message);
        toast.error(message);
        return;
      }
    }

    const nextCost = canEditCost ? Number(cost) : Number(initialCost ?? 0);
    const shouldSaveCost = canEditCost && nextCost !== Number(initialCost ?? 0);
    const changedRows = parsedRows
      .filter(
        (row) =>
          row.isNew ||
          row.size !== row.originalSize ||
          row.stock !== row.originalStock,
      )
      .sort((left, right) =>
        left.size === "" && right.size !== ""
          ? -1
          : right.size === "" && left.size !== ""
            ? 1
            : 0,
      );

    if (!shouldSaveCost && changedRows.length === 0) {
      toast.info("No stock or cost changes to save.");
      return;
    }

    setSaving(true);
    try {
      const trimmedNote = note.trim() || undefined;
      if (shouldSaveCost) {
        await saveProductCost(productId, {
          cost: nextCost,
          note: trimmedNote,
        });
      }
      for (const row of changedRows) {
        await adjustProductStock(productId, {
          direction: "set",
          quantity: row.stock,
          size: row.size || undefined,
          note: trimmedNote,
        });
      }

      const savedRows: ProductSizeStock[] =
        canEditStock && parsedRows.length > 0
          ? parsedRows.map((row) => ({
              size: row.size,
              stock: row.stock,
              cost: nextCost,
            }))
          : initialRows.length > 0
            ? initialRows.map((row) => ({ ...row, cost: nextCost }))
            : [
                {
                  size: "",
                  stock: Math.trunc(currentStock),
                  cost: nextCost,
                },
              ];
      const parts: string[] = [];
      if (shouldSaveCost) {
        parts.push(`cost ${formatMoney(nextCost, currencySymbol)}`);
      }
      if (changedRows.length > 0) {
        parts.push(
          `${changedRows.length} stock row${changedRows.length === 1 ? "" : "s"}`,
        );
      }
      toast.success(`Updated ${parts.join(" · ")}.`);
      onSaved(savedRows, nextCost);
      onClose();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Stock and cost could not be updated."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen && !saving) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[540px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading className="flex items-center gap-2">
              <PackagePen className="h-4 w-4 text-indigo-600" />
              Stock &amp; cost
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {productName} · current stock{" "}
              {currentTotalStock.toLocaleString("en-US")}
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              {canEditCost ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                  <TextField
                    name="unitCost"
                    type="number"
                    value={cost}
                    onChange={(value) => {
                      setCost(value);
                      if (formError) setFormError("");
                    }}
                  >
                    <Label>Unit cost ({currencySymbol})</Label>
                    <Input type="number" min={0} step="0.01" />
                  </TextField>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
                    Applies to every size row. Used for COGS and profit
                    calculations.
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Unit cost
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {formatMoney(Number(initialCost ?? 0), currencySymbol)}
                  </span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      Size-wise stock
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      Set the exact stock quantity for each size.
                    </p>
                  </div>
                  {canEditStock && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={addSizeRow}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add size
                    </Button>
                  )}
                </div>

                {hasLegacyUnsizedStock && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
                    {hasRealSizeRows
                      ? "Legacy unsized stock is still present. Split it across the size rows and set the unsized row to 0 before saving."
                      : "This product has unsized stock. When adding real sizes, split that stock across the size rows and set the unsized row to 0 — it will never be zeroed automatically."}
                  </p>
                )}

                <div className="mt-2.5 max-h-[260px] space-y-2 overflow-y-auto pr-0.5">
                  {rows.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
                      {row.isNew ? (
                        <TextField
                          name={`size-${row.id}`}
                          value={row.size}
                          onChange={(value) =>
                            updateRow(row.id, { size: value })
                          }
                          className="min-w-0 flex-1"
                        >
                          <Label className="sr-only">Size name</Label>
                          <Input placeholder="Size name (e.g. XL)" />
                        </TextField>
                      ) : (
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-800">
                            {row.size ||
                              (rows.some((item) => item.size.trim() !== "")
                                ? "Unsized (legacy — needs split)"
                                : "Default (Unsized)")}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            Current stock {row.originalStock.toLocaleString("en-US")}
                          </p>
                        </div>
                      )}

                      {canEditStock ? (
                        <TextField
                          name={`stock-${row.id}`}
                          type="number"
                          value={row.stock}
                          onChange={(value) =>
                            updateRow(row.id, { stock: value })
                          }
                          className="w-28 shrink-0"
                        >
                          <Label className="sr-only">
                            Stock quantity for{" "}
                            {row.size.trim() || "unsized"}
                          </Label>
                          <Input type="number" step="1" />
                        </TextField>
                      ) : (
                        <span className="w-20 shrink-0 text-right text-xs font-bold text-slate-900 tabular-nums">
                          {row.stock}
                        </span>
                      )}

                      {row.isNew && canEditStock && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          aria-label="Remove size row"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {canEditStock && rows.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-[11px] text-slate-500">
                      No size rows. Add a size to set stock.
                    </div>
                  )}
                </div>
              </div>

              <TextField name="inventoryNote" value={note} onChange={setNote}>
                <Label>Note (optional)</Label>
                <Input placeholder="Reason or reference for this update" />
              </TextField>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700"
                >
                  {formError}
                </p>
              )}
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isPending={saving}
              onClick={submit}
            >
              <PackagePen />
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
