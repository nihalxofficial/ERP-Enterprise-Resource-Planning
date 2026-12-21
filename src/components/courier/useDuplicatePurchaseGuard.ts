"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DuplicatePurchaseCheck } from "@/types";

export function useDuplicatePurchaseGuard() {
  const [pendingDuplicate, setPendingDuplicate] =
    useState<DuplicatePurchaseCheck | null>(null);
  const resolverRef = useRef<((confirmed: boolean) => void) | null>(null);

  useEffect(
    () => () => {
      resolverRef.current?.(false);
      resolverRef.current = null;
    },
    [],
  );

  const askDuplicateConfirmation = useCallback(
    (check: DuplicatePurchaseCheck) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        setPendingDuplicate(check);
      }),
    [],
  );

  const resolveDuplicateConfirmation = useCallback((confirmed: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setPendingDuplicate(null);
    resolve?.(confirmed);
  }, []);

  return {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  };
}
