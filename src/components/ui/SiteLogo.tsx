/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import erpLogo from "@/assets/erp-logo.png";

function radiusForSize(size: number): string {
  if (size >= 44) return "rounded-2xl";
  if (size >= 36) return "rounded-xl";
  if (size >= 28) return "rounded-lg";
  return "rounded-md";
}

export default function SiteLogo({
  appName,
  logoUrl,
  size = 40,
  className = "",
}: {
  appName?: string | null;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const name = appName?.trim() || "ERP";
  const url = logoUrl?.trim();
  const radius = radiusForSize(size);

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-white ${radius} ${className}`}
    >
      {url ? (
        <img
          src={url}
          alt={`${name} logo`}
          width={size}
          height={size}
          style={{ width: size, height: size }}
          className="h-full w-full object-contain"
        />
      ) : (
        <Image
          src={erpLogo}
          alt={`${name} logo`}
          width={size}
          height={size}
          priority
          style={{ width: size, height: size }}
          className="h-full w-full object-contain"
        />
      )}
    </span>
  );
}
