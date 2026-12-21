"use client";

import type { ReactNode } from "react";
import { AlertDialog } from "@heroui/react";
import Button from "@/components/ui/Button";

type ConfirmStatus = "accent" | "warning" | "danger";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  status?: ConfirmStatus;
  busy?: boolean;
  children?: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  status = "warning",
  busy = false,
  children,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <AlertDialog.Container>
        <AlertDialog.Dialog className="sm:max-w-[420px]">
          <AlertDialog.CloseTrigger />
          <AlertDialog.Header>
            <AlertDialog.Icon status={status} />
            <AlertDialog.Heading>{title}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p className="text-sm leading-relaxed text-slate-600">
              {description}
            </p>
            {children}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="tertiary" onClick={onClose}>
              {cancelLabel}
            </Button>
            <Button
              variant={
                status === "danger"
                  ? "danger"
                  : status === "warning"
                    ? "warning"
                    : "accent"
              }
              isPending={busy}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
