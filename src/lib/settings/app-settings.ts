import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface AppSettings {
  appName: string;
  slogan: string;
  phone: string;
  email: string;
  address: string;
  copyright: string;
  description: string;
}

export const APP_SETTINGS_DEFAULTS: AppSettings = {
  appName: "Commerce ERP",
  slogan: "Operations Suite",
  phone: "",
  email: "",
  address: "",
  copyright: "© 2026 Commerce ERP",
  description:
    "Commerce ERP dashboard for orders, delivery, and operations.",
};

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
