"use client";

import { useMemo, useState } from "react";
import {
  Card,
  Checkbox,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
} from "@heroui/react";
import { Plus, Save } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import {
  createProductVariationSafe,
  updateProductSafe,
  updateProductVariationSafe,
} from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  ProductDetail,
  WooProductAttribute,
  WooProductVariation,
  WooProductVariationAttribute,
} from "@/types";

interface ProductVariationDialogProps {
  open: boolean;
  product: ProductDetail;
  variation: WooProductVariation | null;
  defaultPrice?: string;
  defaultSalePrice?: string;
  onClose: () => void;
  onSaved: () => void;
}

function parseList(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function buildCombinations(
  product: ProductDetail,
  attributeLists: Record<string, string>,
): WooProductVariationAttribute[][] {
  const axes = product.attributeOptions
    .map((attribute) => ({
      name: attribute.name,
      options: parseList(attributeLists[attribute.name] ?? ""),
    }))
    .filter((axis) => axis.options.length > 0);

  if (axes.length === 0) return [];

  return axes.reduce<WooProductVariationAttribute[][]>(
    (acc, axis) =>
      acc.flatMap((current) =>
        axis.options.map((option) => [
          ...current,
          { name: axis.name, option },
        ]),
      ),
    [[]],
  );
}

function ownVariationSku(
  variationSku?: string | null,
  parentSku?: string | null,
): string {
  const v = (variationSku ?? "").trim();
  const p = (parentSku ?? "").trim();
  if (!v) return "";
  if (p && v.toLowerCase() === p.toLowerCase()) return "";
  return v;
}

export default function ProductVariationDialog({
  open,
  product,
  variation,
  defaultPrice,
  defaultSalePrice,
  onClose,
  onSaved,
}: ProductVariationDialogProps) {
  const [attributes, setAttributes] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.attributeOptions.map((attribute) => {
        const current = variation?.attributes.find(
          (item) => item.name.toLowerCase() === attribute.name.toLowerCase(),
        );
        return [attribute.name, current?.option ?? attribute.options[0] ?? ""];
      }),
    ),
  );
  const [attributeLists, setAttributeLists] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        product.attributeOptions.map((attribute) => [
          attribute.name,
          attribute.options[0] ?? "",
        ]),
      ),
  );
  const [form, setForm] = useState(() => ({
    sku: ownVariationSku(variation?.sku, product.sku),
    status: (variation?.status ?? "publish") as string,
    regularPrice:
      variation?.regular_price ||
      variation?.price ||
      defaultPrice ||
      "",
    salePrice: variation?.sale_price ?? defaultSalePrice ?? "",
    manageStock: variation?.manage_stock ?? true,
    stockQuantity:
      variation?.stock_quantity !== null &&
      variation?.stock_quantity !== undefined
        ? String(variation.stock_quantity)
        : "0",
    lowStockAmount: "2",
    imageUrl: variation?.image?.src ?? "",
    imageId: variation?.image?.id ?? (null as number | null),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const combinations = useMemo(
    () => (variation ? [] : buildCombinations(product, attributeLists)),
    [variation, product, attributeLists],
  );

  const isSingleCreate = !variation && combinations.length <= 1;

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      const reg = Number(form.regularPrice);
      const sale = form.salePrice.trim() !== "" ? Number(form.salePrice) : null;

      if (!form.regularPrice.trim() || !Number.isFinite(reg) || reg < 0) {
        throw new Error("Enter a valid regular price for the variation.");
      }

      if (sale !== null && (!Number.isFinite(sale) || sale < 0 || sale >= reg)) {
        throw new Error(
          "Sale price must be zero or more and less than regular price.",
        );
      }

      const trimmedImage = form.imageUrl.trim();
      const shared = {
        status: form.status as ProductDetail["status"],
        regularPrice: form.regularPrice.trim(),
        salePrice: form.salePrice.trim(),
        manageStock: form.manageStock,
        ...(form.manageStock
          ? {
              stockQuantity: Number(form.stockQuantity) || 0,
              lowStockAmount: Number(form.lowStockAmount) || 0,
            }
          : {}),
      };

      if (variation) {
        const originalImage = (variation.image?.src ?? "").trim();
        const originalSku = ownVariationSku(variation.sku, product.sku);
        const nextSku = form.sku.trim();
        const result = await updateProductVariationSafe(
          product.id,
          variation.id,
          {
            attributes: product.attributeOptions.map((attribute) => ({
              name: attribute.name,
              option:
                attributes[attribute.name] ?? attribute.options[0] ?? "",
            })),
            ...(nextSku !== originalSku ? { sku: nextSku } : {}),
            ...shared,
            ...(trimmedImage !== originalImage
              ? {
                  imageUrl: trimmedImage,
                  ...(form.imageId ? { imageId: form.imageId } : {}),
                }
              : {}),
          },
        );

        if (!result.ok) {
          throw new Error(result.error);
        }
      } else {
        if (product.attributeOptions.length === 0) {
          throw new Error(
            "Add product attributes first (in Edit product) before creating variations.",
          );
        }

        if (combinations.length === 0) {
          throw new Error("Enter at least one comma-separated option.");
        }

        if (combinations.length > 100) {
          throw new Error("Keep the combinations at 100 or fewer.");
        }

        // Ensure any newly entered options exist on the parent product's attributes.
        let attributesChanged = false;
        const nextAttributes: WooProductAttribute[] = product.attributeOptions.map(
          (attribute, index) => {
            const entered = parseList(attributeLists[attribute.name] ?? "");
            const merged = Array.from(
              new Set([...attribute.options, ...entered]),
            );
            if (merged.length !== attribute.options.length) {
              attributesChanged = true;
            }
            return {
              name: attribute.name,
              options: merged,
              position: index,
              visible: true,
              variation: true,
            };
          },
        );

        if (attributesChanged) {
          const attrUpdate = await updateProductSafe(product.id, {
            attributes: nextAttributes,
          });
          if (!attrUpdate.ok) {
            throw new Error(attrUpdate.error);
          }
        }

        const failures: string[] = [];

        for (const combination of combinations) {
          const result = await createProductVariationSafe(product.id, {
            attributes: combination,
            ...(isSingleCreate && form.sku.trim()
              ? { sku: form.sku.trim() }
              : {}),
            ...shared,
            ...(trimmedImage
              ? {
                  imageUrl: trimmedImage,
                  ...(form.imageId ? { imageId: form.imageId } : {}),
                }
              : {}),
          });
          if (!result.ok) {
            failures.push(result.error);
          }
        }

        if (failures.length > 0) {
          throw new Error(
            `${failures.length} of ${combinations.length} variations failed. ${failures[0]}`,
          );
        }
      }

      toast.success(variation ? "Variation updated." : "Variations created.");
      onSaved();
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Variation could not be saved.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[620px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {variation ? "Edit variation" : "Add variations"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {product.name} · per-variation pricing, stock, SKU, and image
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              {!variation && product.attributeOptions.length === 0 ? (
                <Card className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 shadow-none">
                  This variable product has no attributes configured yet. Open{" "}
                  <span className="font-semibold">Edit product</span> to add
                  attributes (such as Size or Color) first.
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {product.attributeOptions.map((attribute) =>
                    variation ? (
                      <Select
                        key={attribute.name}
                        fullWidth
                        aria-label={attribute.name}
                        value={attributes[attribute.name]}
                        onChange={(value) =>
                          setAttributes((current) => ({
                            ...current,
                            [attribute.name]: String(value ?? ""),
                          }))
                        }
                      >
                        <Label>{attribute.name}</Label>
                        <Select.Trigger>
                          <Select.Value />
                          <Select.Indicator />
                        </Select.Trigger>
                        <Select.Popover>
                          <ListBox>
                            {attribute.options.map((option) => (
                              <ListBox.Item
                                key={option}
                                id={option}
                                textValue={option}
                              >
                                {option}
                                <ListBox.ItemIndicator />
                              </ListBox.Item>
                            ))}
                          </ListBox>
                        </Select.Popover>
                      </Select>
                    ) : (
                      <div key={attribute.name} className="sm:col-span-2 space-y-1.5">
                        <TextField
                          name={attribute.name}
                          value={attributeLists[attribute.name]}
                          onChange={(value) =>
                            setAttributeLists((current) => ({
                              ...current,
                              [attribute.name]: value,
                            }))
                          }
                        >
                          <Label>{attribute.name} (comma separated)</Label>
                          <Input placeholder={attribute.options.join(", ")} />
                        </TextField>
                        {attribute.options.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {attribute.options.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  const current = parseList(
                                    attributeLists[attribute.name] ?? "",
                                  );
                                  const next = current.includes(opt)
                                    ? current.filter((item) => item !== opt)
                                    : [...current, opt];
                                  setAttributeLists((prev) => ({
                                    ...prev,
                                    [attribute.name]: next.join(", "),
                                  }));
                                }}
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition ${
                                  parseList(
                                    attributeLists[attribute.name] ?? "",
                                  ).includes(opt)
                                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ),
                  )}

                  <TextField
                    isRequired
                    name="regularPrice"
                    type="number"
                    value={form.regularPrice}
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        regularPrice: value,
                      }))
                    }
                  >
                    <Label>Regular price</Label>
                    <Input min={0} step="0.01" />
                  </TextField>

                  <TextField
                    name="salePrice"
                    type="number"
                    value={form.salePrice}
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        salePrice: value,
                      }))
                    }
                  >
                    <Label>Sale price</Label>
                    <Input min={0} step="0.01" />
                  </TextField>

                  {(variation || isSingleCreate) && (
                    <div className="sm:col-span-2">
                      <TextField
                        name="sku"
                        value={form.sku}
                        onChange={(value) =>
                          setForm((current) => ({ ...current, sku: value }))
                        }
                      >
                        <Label>SKU (unique, optional)</Label>
                        <Input placeholder="Leave blank or enter a unique SKU" />
                      </TextField>
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <Select
                      fullWidth
                      aria-label="Variation status"
                      value={form.status}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          status: String(value ?? "publish"),
                        }))
                      }
                    >
                      <Label>Variation status</Label>
                      <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          <ListBox.Item id="publish" textValue="Published">
                            Published
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                          <ListBox.Item id="draft" textValue="Draft">
                            Draft
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                          <ListBox.Item id="pending" textValue="Pending">
                            Pending
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                          <ListBox.Item id="private" textValue="Private">
                            Private
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        </ListBox>
                      </Select.Popover>
                    </Select>
                  </div>

                  <div className="sm:col-span-2">
                    <ImageUploadField
                      value={form.imageUrl}
                      onChange={(value) =>
                        setForm((current) => ({ ...current, imageUrl: value }))
                      }
                      onUploaded={(id) =>
                        setForm((current) => ({ ...current, imageId: id }))
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Checkbox
                      aria-label="Manage stock"
                      isSelected={form.manageStock}
                      onChange={(isSelected) =>
                        setForm((current) => ({
                          ...current,
                          manageStock: isSelected,
                        }))
                      }
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                        Manage stock
                      </Checkbox.Content>
                    </Checkbox>
                  </div>

                  {form.manageStock && (
                    <>
                      <TextField
                        name="stockQuantity"
                        type="number"
                        value={form.stockQuantity}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            stockQuantity: value,
                          }))
                        }
                      >
                        <Label>Stock quantity</Label>
                        <Input min={0} />
                      </TextField>

                      <TextField
                        name="lowStockAmount"
                        type="number"
                        value={form.lowStockAmount}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            lowStockAmount: value,
                          }))
                        }
                      >
                        <Label>Low stock threshold</Label>
                        <Input min={0} />
                      </TextField>
                    </>
                  )}
                </div>
              )}

              {!variation && combinations.length > 0 && (
                <p className="text-[11px] text-slate-500">
                  {combinations.length} variation
                  {combinations.length === 1 ? "" : "s"} will be created:{" "}
                  {combinations
                    .slice(0, 4)
                    .map((combo) =>
                      combo.map((part) => part.option).join(" / "),
                    )
                    .join(", ")}
                  {combinations.length > 4 ? "…" : ""}
                </p>
              )}

              {error && (
                <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                  {error}
                </Card>
              )}
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isPending={saving}
              disabled={!variation && product.attributeOptions.length === 0}
              onClick={submit}
            >
              {variation ? <Save /> : <Plus />}
              {variation ? "Save variation" : "Add variations"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
