/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import erpLogo from "@/assets/erp-logo.png";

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

  if (url) {
    return (
      <img
        src={url}
        alt={`${name} logo`}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-xl object-contain ${className}`}
      />
    );
  }

  return (
    <Image
      src={erpLogo}
      alt={`${name} logo`}
      width={size}
      height={size}
      priority
      style={{ width: size, height: size }}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
