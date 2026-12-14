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
import { Save } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { bulkUpdateProductStock } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";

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
      const results = await bulkUpdateProductStock({
        ids,
        action,
        quantity: quantityValue,
      });
      const payload = {
        failed: results.filter((result) => result.error).length,
      };

      onApplied();

      if ((payload.failed ?? 0) > 0) {
        setError(
          `${payload.failed} product(s) could not be updated. Variable products are managed per variation — use the product details page.`,
        );
        toast.error("Some products could not be updated.");
        return;
      }

      toast.success("Stock updated.");
      onClose();
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Stock could not be updated."),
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
              <Save />
              Update stock
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}