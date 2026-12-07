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
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import {
  createProductVariation,
  updateProductVariation,
} from "@/lib/action/products";
import type {
  ProductDetail,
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

function parseOptions(value: string): string[] {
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
  lists: Record<string, string>,
): WooProductVariationAttribute[][] {
  let combinations: WooProductVariationAttribute[][] = [[]];

  for (const attribute of product.attributeOptions) {
    const options = parseOptions(lists[attribute.name] ?? "");
    if (options.length === 0) continue;

    combinations = combinations.flatMap((combination) =>
      options.map((option) => [
        ...combination,
        { name: attribute.name, option },
      ]),
    );
  }

  return combinations;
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
  const [attributes, setAttributes] = useState<Record<string, string>>(() => {
    const values: Record<string, string> = {};
    for (const attribute of product.attributeOptions) {
      const existing = variation?.attributes.find(
        (item) => item.name === attribute.name,
      );
      values[attribute.name] = existing?.option ?? attribute.options[0] ?? "";
    }
    return values;
  });
  const [attributeLists, setAttributeLists] = useState<Record<string, string>>(
    () => {
      const values: Record<string, string> = {};
      for (const attribute of product.attributeOptions) {
        values[attribute.name] = attribute.options.join(", ");
      }
      return values;
    },
  );
  const [form, setForm] = useState(() => ({
    sku: variation?.sku ?? "",
    status: (variation?.status ?? "publish") as string,
    regularPrice:
      variation?.regular_price ||
      variation?.price ||
      defaultPrice ||
      (product.regularPrice || product.price).toString(),
    salePrice: variation?.sale_price ?? defaultSalePrice ?? "",
    manageStock: variation?.manage_stock ?? true,
    stockQuantity:
      variation?.stock_quantity !== null &&
      variation?.stock_quantity !== undefined
        ? String(variation.stock_quantity)
        : "0",
    lowStockAmount: "2",
    imageUrl: variation?.image?.src ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      const shared = {
        status: form.status as ProductDetail["status"],
        salePrice: form.salePrice,
        manageStock: form.manageStock,
        stockQuantity: Number(form.stockQuantity) || 0,
        lowStockAmount: Number(form.lowStockAmount) || 0,
        imageUrl: form.imageUrl,
      };

      if (variation) {
        await updateProductVariation(product.id, variation.id, {
          attributes: product.attributeOptions.map((attribute) => ({
            name: attribute.name,
            option:
              attributes[attribute.name] ?? attribute.options[0] ?? "",
          })),
          sku: form.sku,
          regularPrice: form.regularPrice,
          ...shared,
        });
      } else {
        const combinations = buildCombinations(product, attributeLists);

        if (combinations.length === 0) {
          throw new Error("Enter at least one comma-separated option.");
        }

        if (combinations.length > 100) {
          throw new Error("Keep the combinations at 100 or fewer.");
        }

        const failures: string[] = [];

        for (const combination of combinations) {
          try {
            await createProductVariation(product.id, {
              attributes: combination,
              sku: "",
              regularPrice: form.regularPrice,
              ...shared,
            });
          } catch (error) {
            failures.push(
              error instanceof Error ? error.message : "Variation failed.",
            );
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
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Variation could not be saved.";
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
              {product.name} · status follows the parent product
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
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
                    <div key={attribute.name} className="sm:col-span-2">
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
                        <Input placeholder="s, m, l" />
                      </TextField>
                    </div>
                  ),
                )}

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

                    <div className="sm:col-span-2">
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
                    </div>
                  </>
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
                      <Label>
                        {variation ? "Stock quantity" : "Stock per variation"}
                      </Label>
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

              {!variation && (
                <p className="text-[11px] text-slate-500">
                  Each comma-separated option creates combinations. Price comes
                  from the parent product. Status follows the parent.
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
            <Button variant="primary" onClick={submit} isPending={saving}>
              {variation ? "Save variation" : "Add variations"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}