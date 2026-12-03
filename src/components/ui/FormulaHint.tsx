"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";

interface TooltipPosition {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

export default function FormulaHint({
  label,
  formula,
}: {
  label: string;
  formula: string;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);

  const show = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const width = 288;
    const half = width / 2;
    const left = Math.max(
      12 + half,
      Math.min(window.innerWidth - 12 - half, rect.left + rect.width / 2),
    );
    const placement = window.innerHeight - rect.bottom < 170 ? "top" : "bottom";

    setPosition({
      left,
      top: placement === "bottom" ? rect.bottom + 8 : rect.top - 8,
      placement,
    });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const close = () => {
      setOpen(false);
      setPosition(null);
    };

    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);

    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <span className="inline-flex align-middle">
      <button
        type="button"
        aria-label={`How ${label} is calculated`}
        onMouseEnter={(event) => show(event.currentTarget)}
        onMouseLeave={() => {
          setOpen(false);
          setPosition(null);
        }}
        onFocus={(event) => show(event.currentTarget)}
        onBlur={() => {
          setOpen(false);
          setPosition(null);
        }}
        className="cursor-help rounded-full p-0.5 text-slate-400 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
      >
        <Info className="h-3 w-3" />
      </button>

      {open &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            role="tooltip"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              transform:
                position.placement === "top"
                  ? "translate(-50%, -100%)"
                  : "translate(-50%, 0)",
            }}
            className="pointer-events-none z-[100] block w-72 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 text-left text-[11px] font-normal leading-5 text-slate-600 shadow-xl"
          >
            <span className="block font-semibold text-slate-900">{label}</span>
            <span className="mt-1 block">{formula}</span>
          </span>,
          document.body,
        )}
    </span>
  );
}