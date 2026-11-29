const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
};

const WOOCOMMERCE_KEYS = [
  "WOOCOMMERCE_STORE_URL",
  "WOOCOMMERCE_CONSUMER_KEY",
  "WOOCOMMERCE_CONSUMER_SECRET",
] as const;

const STEADFAST_KEYS = ["STEADFAST_API_KEY", "STEADFAST_SECRET_KEY"] as const;

export const STEADFAST_BASE_URL = "https://portal.packzy.com/api/v1";

export interface IntegrationStatus {
  configured: boolean;
  missing: string[];
}

export interface WooCommerceConfig {
  storeUrl: string;
  consumerKey: string;
  consumerSecret: string;
  currency: string;
  currencySymbol: string;
  timeZone: string;
}

export interface SteadfastConfig {
  apiKey: string;
  secretKey: string;
}

function read(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : undefined;
}

function statusFor(keys: readonly string[]): IntegrationStatus {
  const missing = keys.filter((key) => !read(key));
  return { configured: missing.length === 0, missing };
}

export function getWooCommerceStatus(): IntegrationStatus {
  return statusFor(WOOCOMMERCE_KEYS);
}

export function getSteadfastStatus(): IntegrationStatus {
  return statusFor(STEADFAST_KEYS);
}

export function getWooCommerceConfig(): WooCommerceConfig {
  const status = getWooCommerceStatus();

  if (!status.configured) {
    throw new Error(
      `WooCommerce is not configured. Missing: ${status.missing.join(", ")}.`,
    );
  }

  const currency = (read("WOOCOMMERCE_CURRENCY") ?? "BDT").toUpperCase();

  return {
    storeUrl: (read("WOOCOMMERCE_STORE_URL") ?? "").replace(/\/+$/, ""),
    consumerKey: read("WOOCOMMERCE_CONSUMER_KEY") ?? "",
    consumerSecret: read("WOOCOMMERCE_CONSUMER_SECRET") ?? "",
    currency,
    currencySymbol:
      read("WOOCOMMERCE_CURRENCY_SYMBOL") ??
      CURRENCY_SYMBOLS[currency] ??
      currency,
    timeZone: getStoreTimeZone(),
  };
}

export function getSteadfastConfig(): SteadfastConfig {
  const status = getSteadfastStatus();

  if (!status.configured) {
    throw new Error(
      `SteadFast is not configured. Missing: ${status.missing.join(", ")}.`,
    );
  }

  return {
    apiKey: read("STEADFAST_API_KEY") ?? "",
    secretKey: read("STEADFAST_SECRET_KEY") ?? "",
  };
}

// Used when WooCommerce is not configured, so the UI can still show store settings.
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
  const timeZone = read("WOOCOMMERCE_TIMEZONE") ?? "Asia/Dhaka";

  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return timeZone;
  } catch {
    return "Asia/Dhaka";
  }
}
