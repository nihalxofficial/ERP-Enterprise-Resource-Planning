"use client";

import { useEffect, useState } from "react";
import { Input, Label, Modal, TextField } from "@heroui/react";
import { PackageMinus, PackagePlus } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { adjustProductStock } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";

const DIRECTION_OPTIONS = [
  { value: "in", label: "Stock in (+)" },
  { value: "out", label: "Stock out (−)" },
  { value: "set", label: "Set exact qty (=)" },
];

export default function ProductStockDialog({
  productId,
  productName,
  currentStock,
  initialSize = "",
  sizes = [],
  onClose,
  onSaved,
}: {
  productId: number | null;
  productName: string;
  currentStock: number;
  initialSize?: string;
  sizes?: string[];
  onClose: () => void;
  onSaved: (stock: number, size: string) => void;
}) {
  const [direction, setDirection] = useState<"in" | "out" | "set">("in");
  const [size, setSize] = useState(initialSize);
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const open = productId !== null;

  useEffect(() => {
    if (open) {
      setSize(initialSize);
    }
  }, [open, initialSize]);

  const submit = async () => {
    if (productId === null) return;
    const amount = Number(quantity);
    if (
      !Number.isFinite(amount) ||
      (direction === "set" ? amount < 0 : amount <= 0)
    ) {
      toast.error(
        direction === "set"
          ? "Enter a quantity of 0 or more."
          : "Enter a quantity greater than zero.",
      );
      return;
    }

    setSaving(true);
    try {
      const result = (await adjustProductStock(productId, {
        direction,
        size: size.trim() || undefined,
        quantity: amount,
        note: note.trim() || undefined,
      })) as { stock?: number; size?: string };
      const stock = Number(result?.stock ?? currentStock);
      const savedSize = result?.size ?? size.trim();
      const sizeLabel = savedSize ? ` (${savedSize})` : "";
      toast.success(
        `${
          direction === "set"
            ? `Set to ${amount}`
            : `${direction === "in" ? "Added" : "Removed"} ${amount} unit${amount === 1 ? "" : "s"}`
        }${sizeLabel} · stock ${stock}`,
      );
      onSaved(stock, savedSize);
      onClose();
      setQuantity("1");
      setSize("");
      setNote("");
    } catch (error) {
      toast.error(getErrorMessage(error, "Stock update failed."));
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
            <Modal.Heading>Stock in / out</Modal.Heading>
            <p className="text-[11px] text-slate-500">
              {productName} · current stock {currentStock}
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              <FilterSelect
                label="Action"
                value={direction}
                options={DIRECTION_OPTIONS}
                className="w-full"
                onChange={(value) =>
                  setDirection(
                    value === "out" ? "out" : value === "set" ? "set" : "in",
                  )
                }
              />

              <TextField name="size" value={size} onChange={setSize}>
                <Label>Size (optional)</Label>
                <Input placeholder="e.g. M, L, XL — leave blank for unsized" />
              </TextField>

              {sizes.length > 0 && (
                <div className="-mt-2 flex flex-wrap gap-1.5">
                  {sizes.map((option) => {
                    const active = size.trim().toLowerCase() === option.toLowerCase();
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSize(option)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
                          active
                            ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}

              <TextField
                name="quantity"
                type="number"
                value={quantity}
                onChange={setQuantity}
              >
                <Label>Quantity</Label>
                <Input type="number" min={direction === "set" ? 0 : 1} step="1" />
              </TextField>

              <TextField name="note" value={note} onChange={setNote}>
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
              {direction === "set"
                ? "Set stock"
                : direction === "in"
                  ? "Stock in"
                  : "Stock out"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
