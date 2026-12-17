import { backendFetch } from "@/lib/core/server";

export interface StoreIntegrationItem {
  id: number;
  name: string;
  domain: string;
  currency: string;
  currencySymbol: string;
  timeZone: string;
  isActive: boolean;
  woocommerce: {
    domain: string;
    consumerKey: string;
    hasConsumerSecret: boolean;
    consumerSecretMasked: string;
    hasWebhookSecret: boolean;
    webhookSecretMasked: string;
    wordpressUsername: string;
    hasWordpressPassword: boolean;
    wordpressPasswordMasked: string;
    status: string;
    lastError: string | null;
    lastCheckedAt: string | null;
    lastSyncedAt: string | null;
  };
  steadfast: {
    apiKey: string;
    name: string;
    hasSecretKey: boolean;
    secretKeyMasked: string;
    hasWebhookToken: boolean;
    webhookTokenMasked: string;
    baseUrl: string;
    autoBook: boolean;
    pickupAddressId: number;
    status: string;
    lastError: string | null;
    lastCheckedAt: string | null;
    lastSyncedAt: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface StoresPageData {
  stores: StoreIntegrationItem[];
  activeStoreId: number | null;
}

export interface WooStoreOption {
  id: number;
  name: string;
  domain: string;
}

export async function getStoresData(): Promise<StoresPageData> {
  return backendFetch<StoresPageData>("/stores");
}

export async function getWooOptions(): Promise<WooStoreOption[]> {
  return backendFetch<WooStoreOption[]>("/stores/woo-options");
}
