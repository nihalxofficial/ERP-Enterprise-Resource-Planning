import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface AppSettings {
  appName: string;
  slogan: string;
  slug: string;
  logoUrl: string;
  phone: string;
  email: string;
  address: string;
  copyright: string;
  description: string;
}

export const APP_SETTINGS_DEFAULTS: AppSettings = {
  appName: "ERP",
  slogan: "Operations Suite",
  slug: "erp",
  logoUrl: "",
  phone: "",
  email: "",
  address: "",
  copyright: "",
  description:
    "Operations dashboard for orders, delivery, inventory and reports.",
};

export function slugifySiteName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getSiteSlug(
  settings: Pick<AppSettings, "slug" | "appName">,
): string {
  return (
    slugifySiteName(settings.slug || "") ||
    slugifySiteName(settings.appName || "") ||
    "erp"
  );
}

export function getSiteCopyright(
  settings: Pick<AppSettings, "copyright" | "appName">,
): string {
  return (
    settings.copyright?.trim() ||
    `© ${new Date().getFullYear()} ${settings.appName?.trim() || "ERP"}`
  );
}

const KEYS = Object.keys(APP_SETTINGS_DEFAULTS);

export async function getAppSettings(): Promise<AppSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("app-settings");
  try {
    const rows = await prisma.setting.findMany({
      where: { key: { in: KEYS } },
      select: { key: true, value: true },
    });
    const stored: Record<string, string> = {};
    for (const row of rows) stored[row.key] = row.value;
    return { ...APP_SETTINGS_DEFAULTS, ...stored };
  } catch {
    return APP_SETTINGS_DEFAULTS;
  }
}
