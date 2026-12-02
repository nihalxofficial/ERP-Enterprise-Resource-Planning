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
import { formatMoney } from "@/lib/format";
import type { ProductDetail, WooProductVariation } from "@/types";

function stockChip(quantity: number | null): {
  color: "success" | "warning" | "danger" | "default";
  label: string;
} {
  if (quantity === null) return { color: "default", label: "Not tracked" };
  if (quantity <= 0) return { color: "danger", label: "Out of stock" };
  if (quantity <= 2) return { color: "warning", label: `${quantity} low` };
  return { color: "success", label: `${quantity} in stock` };
}

function variationLabel(variation: WooProductVariation): string {
  return variation.attributes
    .map((attribute) => `${attribute.name}: ${attribute.option}`)
    .join(" · ");
}

interface ProductDetailDialogProps {
  open: boolean;
  product: ProductDetail | null;
  loading: boolean;
  currencySymbol: string;
  onClose: () => void;
  onReload: (id: number) => void;
}

export default function ProductDetailDialog({
  open,
  product,
  loading,
  currencySymbol,
  onClose,
  onReload,
}: ProductDetailDialogProps) {
  const [quantity, setQuantity] = useState("1");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const adjust = async (
    direction: "in" | "out",
    variationId?: number,
  ) => {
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

  const stock = product ? stockChip(product.stockQuantity) : null;

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[720px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{product?.name ?? "Product details"}</Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {product
                ? `${product.type} · ${product.sku || "No SKU"}`
                : "Reading product from WooCommerce."}
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !product ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading product…
              </p>
            ) : (
              <div className="space-y-5">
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
                      Stock
                    </p>
                    <div className="mt-1">
                      {stock && (
                        <Chip color={stock.color} size="sm" variant="soft">
                          <Chip.Label>{stock.label}</Chip.Label>
                        </Chip>
                      )}
                    </div>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Variations
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                      {product.type === "variable"
                        ? product.variations.length
                        : "—"}
                    </p>
                  </Card>
                  <Card className="gap-0 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-none">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </p>
                    <p className="mt-1 text-xs font-semibold capitalize text-slate-700">
                      {product.status}
                    </p>
                  </Card>
                </div>

                {product.attributes.length > 0 && (
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Attributes
                    </h3>
                    <div className="mt-2 space-y-1">
                      {product.attributes.map((attribute) => (
                        <p key={attribute} className="text-xs text-slate-600">
                          {attribute}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Stock adjustment
                    </h3>
                    <div className="flex items-end gap-2">
                      <TextField
                        name="quantity"
                        type="number"
                        value={quantity}
                        onChange={setQuantity}
                      >
                        <Label className="text-[9px]">Qty</Label>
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
                  </div>
                  {!product.manageStock && product.type === "simple" && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Stock management is disabled. Enable it in Edit to adjust
                      quantity.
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
                              <Table.Column isRowHeader>
                                Variation
                              </Table.Column>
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
                                );
                                return (
                                  <Table.Row key={variation.id} id={variation.id}>
                                    <Table.Cell className="text-xs text-slate-700">
                                      {variationLabel(variation) || `#${variation.id}`}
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
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}