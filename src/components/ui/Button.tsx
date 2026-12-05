"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "ghost"
  | "danger"
  | "dangerSoft";

type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 focus-visible:ring-indigo-500/40",
  secondary:
    "border border-slate-200/80 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:ring-slate-300",
  tertiary:
    "border border-transparent bg-transparent text-slate-600 hover:bg-slate-100 focus-visible:ring-slate-300",
  ghost: "text-slate-600 hover:bg-slate-100 focus-visible:ring-slate-300",
  danger:
    "bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-500/40",
  dangerSoft:
    "border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 focus-visible:ring-rose-400/40",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-2.5 text-[11px]",
  md: "h-9 px-3.5 text-xs",
  lg: "h-10 px-5 text-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isPending?: boolean;
  isIconOnly?: boolean;
  href?: string;
  children?: ReactNode;
}

export default function Button({
  variant = "secondary",
  size = "md",
  isPending = false,
  isIconOnly = false,
  className = "",
  children,
  disabled,
  type = "button",
  href,
  ...rest
}: ButtonProps) {
  const layout = isIconOnly ? "h-8 w-8 p-0" : SIZES[size];
  const classes = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${layout} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || isPending}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
}