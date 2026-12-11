"use client";

import { useEffect, useRef } from "react";

interface ScannerOptions {
  minLength?: number;
  // Max gap between two scanned characters (ms). Human typing is far slower.
  maxGapMs?: number;
}

// USB/Bluetooth barcode scanners act as a keyboard wedge: they type the code
// very fast and finish with Enter. This captures that stream no matter where
// focus is on the page (except inside a real input/textarea, where the focused
// field handles it).
export function useBarcodeScanner(
  onScan: (code: string) => void,
  options: ScannerOptions = {},
) {
  const callback = useRef(onScan);
  callback.current = onScan;

  const minLength = options.minLength ?? 3;
  const maxGapMs = options.maxGapMs ?? 60;

  useEffect(() => {
    let buffer = "";
    let lastAt = 0;

    const isEditable = (target: EventTarget | null) => {
      const element = target as HTMLElement | null;
      if (!element) return false;
      const tag = element.tagName?.toLowerCase();
      return (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        element.isContentEditable === true
      );
    };

    const handler = (event: KeyboardEvent) => {
      if (isEditable(event.target)) return;

      if (event.key === "Enter") {
        const code = buffer;
        const fresh = Date.now() - lastAt < maxGapMs * 3;
        buffer = "";
        lastAt = 0;
        if (code.length >= minLength && fresh) {
          event.preventDefault();
          callback.current(code);
        }
        return;
      }

      if (event.key.length !== 1) return;

      const now = Date.now();
      if (now - lastAt > maxGapMs * 3) {
        buffer = "";
      }
      buffer += event.key;
      lastAt = now;
    };

    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [minLength, maxGapMs]);
}
