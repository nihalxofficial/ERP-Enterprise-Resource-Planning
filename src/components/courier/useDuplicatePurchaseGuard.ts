"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DuplicatePurchaseCheck } from "@/types";

export function useDuplicatePurchaseGuard() {
  const [pendingDuplicate, setPendingDuplicate] =
    useState<DuplicatePurchaseCheck | null>(null);
  const resolverRef = useRef<((confirmed: boolean) => void) | null>(null);
  const activeOrderIdRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      resolverRef.current?.(false);
      resolverRef.current = null;
      activeOrderIdRef.current = null;
    },
    [],
  );

  const askDuplicateConfirmation = useCallback(
    (check: DuplicatePurchaseCheck) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        activeOrderIdRef.current = check.orderId;
        setPendingDuplicate(check);
      }),
    [],
  );

  const resolveDuplicateConfirmation = useCallback(
    (confirmed: boolean, orderId?: number) => {
      // Ignore late close events from a previous dialog instance.
      if (orderId !== undefined && activeOrderIdRef.current !== orderId) {
        return;
      }
      const resolve = resolverRef.current;
      resolverRef.current = null;
      activeOrderIdRef.current = null;
      setPendingDuplicate(null);
      resolve?.(confirmed);
    },
    [],
  );

  return {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  };
}
