"use client";

import { useState } from "react";
import {
  Button,
  Card,
  Chip,
  Input,
  Label,
  Modal,
  Table,
  TextField,
} from "@heroui/react";
import { Boxes, Pencil } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { ProductDetail, WooProductVariation } from "@/types";

function stockChip(
  quantity: number | null,
  threshold = 2,
): {
  color: "success" | "warning" | "danger" | "default";
  label: string;
} {
  if (quantity === null) return { color: "default", label: "Not tracked" };
  if (quantity <= 0) return { color: "danger", label: "Out of stock" };
  if (quantity <= threshold) return { color: "warning", label: `${quantity} low` };
  return { color: "success", label: `${quantity} in stock` };
}

function statusColor(status: string): "success" | "warning" | "accent" | "default" {
  if (status === "publish") return "success";
  if (status === "pending") return "warning";
  if (status === "private") return "accent";
  return "default";
}

function variationLabel(variation: WooProductVariation): string {
  return variation.attributes
    .map((attribute) => `${attribute.name}: ${attribute.option}`)
    .join(" · ");
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface ProductDetailDialogProps {
  open: boolean;
  product: ProductDetail | null;
  loading: boolean;
  currencySymbol: string;
  onClose: () => void;
  onReload: (id: number) => void;
  onEdit: (id: number) => void;
}

export default function ProductDetailDialog({
  open,
  product,
  loading,
  currencySymbol,
  onClose,
  onReload,
  onEdit,
}: ProductDetailDialogProps) {
  const [quantity, setQuantity] = useState("1");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const adjust = async (direction: "in" | "out", variationId?: number) => {
    if (!product) return;

    setSavingId(variationId ?? product.id);
    setError("");

    try {
      const response = await fetch(`/api/products/${product.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction,
          quantity: Number(quantity) || 1,
          ...(variationId ? { variationId } : {}),
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Stock could not be updated.");
      }

      onReload(product.id);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Stock could not be updated.",
      );
    } finally {
      setSavingId(null);
    }
  };

  const threshold = product?.lowStockAmount ?? 2;
  const stock = product ? stockChip(product.stockQuantity, threshold) : null;

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[760px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{product?.name ?? "Product details"}</Modal.Heading>
            <p className="text-[11px] capitalize text-slate-500">
              {product
                ? `${product.type} product · ${product.sku || "No SKU"}`
                : "Reading product from WooCommerce."}
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !product ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading product...
              </p>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {product.image ? (
                    <div
                      className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 bg-slate-100 bg-cover bg-center"
                      style={{ backgroundImage: `url("${product.image}")` }}
                      role="img"
                      aria-label={product.name}
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-400">
                      <Boxes className="h-8 w-8" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip
                        color={statusColor(product.status)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{product.status}</Chip.Label>
                      </Chip>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Created {formatDate(product.dateCreated)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.categories.length > 0 ? (
                        product.categories.map((category) => (
                          <span
                            key={category}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                          >
                            {category}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Uncategorized
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-500">
                      SKU: {product.sku || "—"} ·{" "}
                      {product.type === "variable"
                        ? `${product.variations.length} variations`
                        : "No variations"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Price
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(product.price, currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Regular
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {formatMoney(product.regularPrice, currencySymbol)}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Sale
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {product.salePrice > 0
                        ? formatMoney(product.salePrice, currencySymbol)
                        : "—"}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Stock
                    </p>
                    <div className="mt-1">
                      {stock && (
                        <Chip color={stock.color} size="sm" variant="soft">
                          <Chip.Label>{stock.label}</Chip.Label>
                        </Chip>
                      )}
                    </div>
                    <p className="mt-1 text-[9px] text-slate-400">
                      Low threshold: {threshold}
                    </p>
                  </Card>
                </div>

                {product.attributes.length > 0 && (
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Attributes
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.attributes.map((attribute) => (
                        <span
                          key={attribute}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600"
                        >
                          {attribute}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Stock adjustment
                  </h3>
                  <div className="mt-2 flex flex-wrap items-end gap-2">
                    <TextField
                      name="quantity"
                      type="number"
                      value={quantity}
                      onChange={setQuantity}
                    >
                      <Label className="text-[9px]">Quantity</Label>
                      <Input className="w-24" min={1} />
                    </TextField>
                    <Button
                      size="sm"
                      variant="secondary"
                      isPending={savingId === product.id}
                      isDisabled={!product.manageStock}
                      onPress={() => adjust("in")}
                    >
                      Stock in
                    </Button>
                    <Button
                      size="sm"
                      variant="danger-soft"
                      isPending={savingId === product.id}
                      isDisabled={!product.manageStock}
                      onPress={() => adjust("out")}
                    >
                      Stock out
                    </Button>
                  </div>
                  {!product.manageStock && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Stock management is disabled for this product.
                      {product.type === "variable"
                        ? " Adjust each variation below."
                        : " Enable it in Edit to adjust quantity."}
                    </p>
                  )}
                </div>

                {product.type === "variable" && (
                  <div>
                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Variations
                    </h3>
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <Table>
                        <Table.ScrollContainer>
                          <Table.Content
                            aria-label="Product variations"
                            className="min-w-[560px] rounded-none border-0 shadow-none"
                          >
                            <Table.Header>
                              <Table.Column isRowHeader>Variation</Table.Column>
                              <Table.Column>SKU</Table.Column>
                              <Table.Column className="text-right">
                                Price
                              </Table.Column>
                              <Table.Column>Stock</Table.Column>
                              <Table.Column className="text-right">
                                Adjust
                              </Table.Column>
                            </Table.Header>
                            <Table.Body>
                              {product.variations.map((variation) => {
                                const variationStock = stockChip(
                                  variation.stock_quantity ?? null,
                                  threshold,
                                );

                                return (
                                  <Table.Row key={variation.id} id={variation.id}>
                                    <Table.Cell className="text-xs text-slate-700">
                                      {variationLabel(variation) ||
                                        `#${variation.id}`}
                                    </Table.Cell>
                                    <Table.Cell className="text-[11px] text-slate-500">
                                      {variation.sku || "—"}
                                    </Table.Cell>
                                    <Table.Cell className="text-right text-xs text-slate-700 tabular-nums">
                                      {formatMoney(
                                        Number(variation.price) || 0,
                                        currencySymbol,
                                      )}
                                    </Table.Cell>
                                    <Table.Cell>
                                      <Chip
                                        color={variationStock.color}
                                        size="sm"
                                        variant="soft"
                                      >
                                        <Chip.Label>
                                          {variationStock.label}
                                        </Chip.Label>
                                      </Chip>
                                    </Table.Cell>
                                    <Table.Cell>
                                      <div className="flex justify-end gap-1">
                                        <Button
                                          size="sm"
                                          variant="secondary"
                                          isPending={savingId === variation.id}
                                          onPress={() =>
                                            adjust("in", variation.id)
                                          }
                                        >
                                          In
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="danger-soft"
                                          isPending={savingId === variation.id}
                                          onPress={() =>
                                            adjust("out", variation.id)
                                          }
                                        >
                                          Out
                                        </Button>
                                      </div>
                                    </Table.Cell>
                                  </Table.Row>
                                );
                              })}
                              {product.variations.length === 0 && (
                                <Table.Row id="empty">
                                  <Table.Cell className="text-xs text-slate-500">
                                    No variations found.
                                  </Table.Cell>
                                  <Table.Cell>—</Table.Cell>
                                  <Table.Cell>—</Table.Cell>
                                  <Table.Cell>—</Table.Cell>
                                  <Table.Cell>—</Table.Cell>
                                </Table.Row>
                              )}
                            </Table.Body>
                          </Table.Content>
                        </Table.ScrollContainer>
                      </Table>
                    </div>
                  </div>
                )}

                {product.description && (
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Description
                    </h3>
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                      {product.description.replace(/<[^>]*>/g, " ").trim()}
                    </p>
                  </div>
                )}

                {error && (
                  <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                    {error}
                  </Card>
                )}
              </div>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onPress={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              isDisabled={!product}
              onPress={() => {
                if (product) onEdit(product.id);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit product
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}