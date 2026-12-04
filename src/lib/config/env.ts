const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
};

function read(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : undefined;
}

export function getErpServerUrl(): string {
  return (read("ERP_SERVER_URL") ?? "http://localhost:5000")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
}

export function getImageUploadKey(): string | null {
  return read("IMAGE_UPLOAD_API_KEY") ?? read("IMGBB_API_KEY") ?? null;
}

export function getCurrencyDisplay(): {
  currency: string;
  currencySymbol: string;
} {
  const currency = (read("WOOCOMMERCE_CURRENCY") ?? "BDT").toUpperCase();
  return {
    currency,
    currencySymbol:
      read("WOOCOMMERCE_CURRENCY_SYMBOL") ??
      CURRENCY_SYMBOLS[currency] ??
      currency,
  };
}

export function getStoreTimeZone(): string {
  return read("STORE_TIMEZONE") ?? "Asia/Dhaka";
}
