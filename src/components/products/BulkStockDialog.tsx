"use client";

import { useState } from "react";
import { Input, Label, Modal, TextField } from "@heroui/react";
import { PackageMinus, PackagePlus } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { bulkAdjustProductStock } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";

export default function BulkStockDialog({
  open,
  direction,
  ids,
  onClose,
  onSaved,
}: {
  open: boolean;
  direction: "in" | "out";
  ids: number[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const amount = Number(quantity);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a quantity greater than zero.");
      return;
    }
    if (ids.length === 0) {
      toast.error("Select at least one product.");
      return;
    }

    setSaving(true);
    try {
      const result = (await bulkAdjustProductStock({
        ids,
        action: direction === "in" ? "add" : "subtract",
        quantity: amount,
        size: size.trim() || undefined,
        note: note.trim() || undefined,
      })) as Array<{ id: number; error?: string }>;
      const failures = (result ?? []).filter((item) => item.error);
      const successCount = (result ?? []).length - failures.length;
      if (failures.length > 0) {
        toast.warning(
          `${successCount} product(s) updated, ${failures.length} failed.`,
        );
      } else {
        toast.success(
          `${direction === "in" ? "Added" : "Removed"} ${amount} unit${
            amount === 1 ? "" : "s"
          } on ${successCount} product${successCount === 1 ? "" : "s"}.`,
        );
      }
      setQuantity("1");
      setSize("");
      setNote("");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Bulk stock update failed."));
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
        <Modal.Dialog className="sm:max-w-[420px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {direction === "in" ? "Bulk stock in" : "Bulk stock out"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {ids.length} product{ids.length === 1 ? "" : "s"} selected
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              <TextField name="bulkSize" value={size} onChange={setSize}>
                <Label>Size (optional)</Label>
                <Input placeholder="e.g. M, L, XL — leave blank for unsized" />
              </TextField>

              <TextField
                name="quantity"
                type="number"
                value={quantity}
                onChange={setQuantity}
              >
                <Label>Quantity per product</Label>
                <Input type="number" min={1} step="1" />
              </TextField>

              <TextField name="bulkNote" value={note} onChange={setNote}>
                <Label>Note (optional)</Label>
                <Input placeholder="Optional reason or reference" />
              </TextField>
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button
              variant={direction === "in" ? "success" : "warning"}
              isPending={saving}
              onClick={submit}
            >
              {direction === "in" ? <PackagePlus /> : <PackageMinus />}
              {direction === "in" ? "Add stock" : "Remove stock"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
