"use client";

import { useState } from "react";
import {
  Card,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
} from "@heroui/react";
import Button from "@/components/ui/Button";

const ACTIONS = [
  { value: "add", label: "Stock in (add)" },
  { value: "remove", label: "Stock out (remove)" },
  { value: "set", label: "Set exact quantity" },
] as const;

type StockAction = (typeof ACTIONS)[number]["value"];

interface ProductStockDialogProps {
  open: boolean;
  ids: number[];
  onClose: () => void;
  onApplied: () => void;
}

export default function ProductStockDialog({
  open,
  ids,
  onClose,
  onApplied,
}: ProductStockDialogProps) {
  const [action, setAction] = useState<StockAction>("add");
  const [quantity, setQuantity] = useState("1");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const quantityValue = Number(quantity);

  const submit = async () => {
    if (ids.length === 0) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/products/bulk-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids,
          action,
          quantity: quantityValue,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        failed?: number;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Stock could not be updated.");
      }

      onApplied();

      if ((payload.failed ?? 0) > 0) {
        setError(
          `${payload.failed} product(s) could not be updated. Variable products are managed per variation — use the product details page.`,
        );
        return;
      }

      onClose();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Stock could not be updated.",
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
        <Modal.Dialog className="sm:max-w-[440px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>Adjust stock</Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {ids.length} product{ids.length > 1 ? "s" : ""} selected. Stock is
              written back to WooCommerce.
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              <Select
                fullWidth
                aria-label="Stock action"
                placeholder="Stock action"
                value={action}
                onChange={(value) => setAction((value as StockAction) ?? "add")}
              >
                <Label>Action</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {ACTIONS.map((option) => (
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

              <TextField
                name="quantity"
                type="number"
                value={quantity}
                onChange={setQuantity}
              >
                <Label>Quantity</Label>
                <Input min={0} />
              </TextField>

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
              disabled={quantityValue < 0 || !Number.isFinite(quantityValue)}
              onClick={submit}
            >
              Update stock
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}