/* eslint-disable @next/next/no-img-element */

function getInitials(appName: string): string {
  const words = appName.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }
  const single = words[0] ?? "";
  return (single.slice(0, 2) || "E").toUpperCase();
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
    <span
      role="img"
      aria-label={`${name} logo`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.34)),
        borderRadius: Math.max(8, Math.round(size * 0.3)),
      }}
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-600 font-extrabold tracking-tight text-white shadow-[0_10px_24px_-14px_rgba(79,70,229,0.75)] ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
