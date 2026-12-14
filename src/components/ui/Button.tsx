"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import styles from "./Button.module.css";

type Variant =
  | "primary"
  | "onDark"
  | "success"
  | "info"
  | "accent"
  | "courier"
  | "warning"
  | "danger"
  | "secondary"
  | "tertiary"
  | "ghost"
  | "successSoft"
  | "infoSoft"
  | "accentSoft"
  | "courierSoft"
  | "warningSoft"
  | "dangerSoft";

type Size = "sm" | "md" | "lg";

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
  const classes = [
    styles.button,
    isIconOnly ? styles.iconOnly : styles[size],
    styles[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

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
