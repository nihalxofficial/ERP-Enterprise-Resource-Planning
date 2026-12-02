"use client";

import { useState } from "react";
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
import Button from "@/components/ui/Button";
import { PRODUCT_STATUS_OPTIONS } from "@/lib/product-options";
import type { ProductDetail, WooProductVariation } from "@/types";

interface ProductVariationDialogProps {
  open: boolean;
  product: ProductDetail;
  variation: WooProductVariation | null;
  onClose: () => void;
  onSaved: () => void;
}

function initialAttributes(
  product: ProductDetail,
  variation: WooProductVariation | null,
) {
  const values: Record<string, string> = {};

  for (const attribute of product.attributeOptions) {
    const existing = variation?.attributes.find(
      (item) => item.name === attribute.name,
    );
    values[attribute.name] = existing?.option ?? attribute.options[0] ?? "";
  }

  return values;
}

export default function ProductVariationDialog({
  open,
  product,
  variation,
  onClose,
  onSaved,
}: ProductVariationDialogProps) {
  const [attributes, setAttributes] = useState(() =>
    initialAttributes(product, variation),
  );
  const [form, setForm] = useState(() => ({
    sku: variation?.sku ?? "",
    status: (variation?.status ?? "publish") as string,
    regularPrice:
      variation?.regular_price ?? variation?.price ?? product.price.toString(),
    salePrice: variation?.sale_price ?? "",
    manageStock: variation?.manage_stock ?? true,
    stockQuantity:
      variation?.stock_quantity !== null &&
      variation?.stock_quantity !== undefined
        ? String(variation.stock_quantity)
        : "0",
    lowStockAmount: "2",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      const payload = {
        attributes: product.attributeOptions.map((attribute) => ({
          name: attribute.name,
          option: attributes[attribute.name] ?? attribute.options[0] ?? "",
        })),
        sku: form.sku,
        status: form.status,
        regularPrice: form.regularPrice,
        salePrice: form.salePrice,
        manageStock: form.manageStock,
        stockQuantity: Number(form.stockQuantity) || 0,
        lowStockAmount: Number(form.lowStockAmount) || 0,
      };

      const response = await fetch(
        variation
          ? `/api/products/${product.id}/variations/${variation.id}`
          : `/api/products/${product.id}/variations`,
        {
          method: variation ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Variation could not be saved.");
      }

      onSaved();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Variation could not be saved.",
      );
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
              {variation ? "Edit variation" : "Add variation"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {product.name} · saved directly to WooCommerce
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.attributeOptions.map((attribute) => (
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
                ))}

                {variation && (
                  <>
                    <TextField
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
                  </>
                )}

                <TextField
                  name="sku"
                  value={form.sku}
                  onChange={(value) =>
                    setForm((current) => ({ ...current, sku: value }))
                  }
                >
                  <Label>SKU</Label>
                  <Input />
                </TextField>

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
                  <Label>Status</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {PRODUCT_STATUS_OPTIONS.map((option) => (
                        <ListBox.Item
                          key={option.value}
                          id={option.value}
                          textValue={option.label}
                        >
                          {option.label}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>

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
            <Button variant="primary" onClick={submit} isPending={saving}>
              {variation ? "Save variation" : "Add variation"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}