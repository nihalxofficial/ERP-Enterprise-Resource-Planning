const SIZE_ALIASES: Record<string, string> = {
  xxs: "XXS",
  xs: "XS",
  s: "S",
  m: "M",
  l: "L",
  xl: "XL",
  xxl: "2XL",
  "2xl": "2XL",
  xxxl: "3XL",
  "3xl": "3XL",
  xxxxl: "4XL",
  "4xl": "4XL",
  xxxxxl: "5XL",
  "5xl": "5XL",
  "6xl": "6XL",
};

const SIZE_PREFIX_PATTERN =
  /^(?:size\s*[:\-]?\s*)?(xxs|xs|s|m|l|xl|xxl|xxxl|xxxxl|xxxxxl|[2-6]xl)(?=$|[\s\-–—(|])/i;

export function normalizeSize(raw: unknown): string {
  const cleaned = String(raw ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  const match = SIZE_PREFIX_PATTERN.exec(cleaned);
  if (match) {
    const alias = SIZE_ALIASES[match[1].toLowerCase()];
    if (alias) return alias;
  }
  return cleaned;
}

export function displaySize(raw: unknown, fallback = "—"): string {
  return normalizeSize(raw) || fallback;
}
