"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Input, Label, Switch, TextField } from "@heroui/react";
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  PlugZap,
  Store,
  Unplug,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import {
  disconnectSteadfast,
  disconnectWooCommerce,
  testSteadfastConnection,
  testWooCommerceConnection,
  updateStore,
  type ConnectionTestResult,
} from "@/lib/action/stores";
import type { StoreIntegrationItem, StoresPageData } from "@/lib/api/stores";

function statusBadge(status: string) {
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
        <CheckCircle2 className="h-3 w-3" />
        Connected
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-700">
        <XCircle className="h-3 w-3" />
        Error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
      <Unplug className="h-3 w-3" />
      Disconnected
    </span>
  );
}

function formatCheckTime(iso: string | null) {
  if (!iso) return "Never checked";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function SecretField({
  label,
  value,
  placeholder,
  visible,
  onToggleVisible,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  visible: boolean;
  onToggleVisible: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <TextField
        fullWidth
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
      >
        <Label>{label}</Label>
        <Input className="pr-10" placeholder={placeholder} />
      </TextField>
      <button
        type="button"
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        onClick={onToggleVisible}
        className="absolute right-2.5 bottom-2 cursor-pointer rounded p-1 text-slate-400 transition hover:text-slate-700"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function StoresView({
  initialData,
}: {
  initialData: StoresPageData;
}) {
  const initialStore =
    initialData.stores.find((item) => item.id === initialData.activeStoreId) ??
    initialData.stores[0] ??
    null;

  const [store, setStore] = useState<StoreIntegrationItem | null>(initialStore);

  const [wooForm, setWooForm] = useState(() => ({
    domain: initialStore?.woocommerce.domain ?? "",
    consumerKey: initialStore?.woocommerce.consumerKey ?? "",
    consumerSecret: "",
    webhookSecret: "",
  }));

  const [sfForm, setSfForm] = useState(() => ({
    apiKey: initialStore?.steadfast.apiKey ?? "",
    secretKey: "",
    baseUrl:
      initialStore?.steadfast.baseUrl ?? "https://portal.packzy.com/api/v1",
    autoBook: initialStore?.steadfast.autoBook ?? true,
  }));

  const [reveal, setReveal] = useState({
    wooKey: false,
    wooSecret: false,
    wooWebhook: false,
    sfKey: false,
    sfSecret: false,
  });

  const [busy, setBusy] = useState<string | null>(null);
  const [wooPing, setWooPing] = useState<ConnectionTestResult | null>(null);
  const [sfPing, setSfPing] = useState<ConnectionTestResult | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState<
    "woo" | "sf" | null
  >(null);

  const syncFromStore = (updated: StoreIntegrationItem) => {
    setStore(updated);
    setWooForm({
      domain: updated.woocommerce.domain,
      consumerKey: updated.woocommerce.consumerKey,
      consumerSecret: "",
      webhookSecret: "",
    });
    setSfForm({
      apiKey: updated.steadfast.apiKey,
      secretKey: "",
      baseUrl: updated.steadfast.baseUrl,
      autoBook: updated.steadfast.autoBook,
    });
  };

  const handleSaveWoo = async (e: FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setBusy("save-woo");
    try {
      const updated = await updateStore(store.id, {
        domain: wooForm.domain,
        woocommerce: {
          domain: wooForm.domain,
          consumerKey: wooForm.consumerKey,
          ...(wooForm.consumerSecret.trim()
            ? { consumerSecret: wooForm.consumerSecret.trim() }
            : {}),
          ...(wooForm.webhookSecret.trim()
            ? { webhookSecret: wooForm.webhookSecret.trim() }
            : {}),
          enabled: true,
        },
      });
      syncFromStore(updated);
      toast.success("WooCommerce credentials saved.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save WooCommerce credentials.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleTestWoo = async () => {
    if (!store) return;
    setBusy("test-woo");
    try {
      const result = await testWooCommerceConnection(store.id);
      setWooPing(result);
      setStore((prev) =>
        prev
          ? {
              ...prev,
              woocommerce: {
                ...prev.woocommerce,
                status: result.status,
                lastError: result.ok ? null : result.message,
                lastCheckedAt: result.checkedAt,
              },
            }
          : prev,
      );
      if (result.ok) {
        toast.success(`WooCommerce connected (${result.latencyMs} ms).`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "WooCommerce test failed.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleSaveSf = async (e: FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setBusy("save-sf");
    try {
      const updated = await updateStore(store.id, {
        steadfast: {
          apiKey: sfForm.apiKey,
          ...(sfForm.secretKey.trim()
            ? { secretKey: sfForm.secretKey.trim() }
            : {}),
          baseUrl: sfForm.baseUrl,
          autoBook: sfForm.autoBook,
          enabled: true,
        },
      });
      syncFromStore(updated);
      toast.success("SteadFast credentials saved.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save SteadFast credentials.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleTestSf = async () => {
    if (!store) return;
    setBusy("test-sf");
    try {
      const result = await testSteadfastConnection(store.id);
      setSfPing(result);
      setStore((prev) =>
        prev
          ? {
              ...prev,
              steadfast: {
                ...prev.steadfast,
                status: result.status,
                lastError: result.ok ? null : result.message,
                lastCheckedAt: result.checkedAt,
              },
            }
          : prev,
      );
      if (result.ok) {
        toast.success(`SteadFast connected (${result.latencyMs} ms).`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "SteadFast test failed.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleDisconnectConfirm = async () => {
    if (!store || !confirmDisconnect) return;
    setBusy("disconnect");
    try {
      if (confirmDisconnect === "woo") {
        const updated = await disconnectWooCommerce(store.id);
        syncFromStore(updated);
        setWooPing(null);
        toast.success("WooCommerce disconnected.");
      } else {
        const updated = await disconnectSteadfast(store.id);
        syncFromStore(updated);
        setSfPing(null);
        toast.success("SteadFast disconnected.");
      }
      setConfirmDisconnect(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Disconnect failed.",
      );
    } finally {
      setBusy(null);
    }
  };

  if (!store) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        No platform configuration found. Check backend database connection.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Platform integrations
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Connect WooCommerce and SteadFast Courier credentials and verify live
          API status.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* WooCommerce Card */}
        <form
          onSubmit={handleSaveWoo}
          className="soft-panel flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  WooCommerce REST API
                </h2>
                <p className="text-[11px] text-slate-500">
                  Last check: {formatCheckTime(store.woocommerce.lastCheckedAt)}
                </p>
              </div>
              {statusBadge(store.woocommerce.status)}
            </div>

            {store.woocommerce.lastError ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                {store.woocommerce.lastError}
              </p>
            ) : null}

            {wooPing ? (
              <div
                className={`rounded-lg border px-3 py-2 text-[11px] ${
                  wooPing.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                <strong>Ping:</strong> {wooPing.message} ({wooPing.latencyMs} ms)
              </div>
            ) : null}

            <TextField
              fullWidth
              value={wooForm.domain}
              onChange={(val) =>
                setWooForm((prev) => ({ ...prev, domain: val }))
              }
            >
              <Label>WooCommerce Store URL</Label>
              <Input placeholder="https://yourstore.com" />
            </TextField>

            <SecretField
              label="Consumer Key"
              value={wooForm.consumerKey}
              placeholder="ck_..."
              visible={reveal.wooKey}
              onToggleVisible={() =>
                setReveal((prev) => ({ ...prev, wooKey: !prev.wooKey }))
              }
              onChange={(val) =>
                setWooForm((prev) => ({ ...prev, consumerKey: val }))
              }
            />

            <SecretField
              label="Consumer Secret"
              value={wooForm.consumerSecret}
              placeholder={
                store.woocommerce.hasConsumerSecret
                  ? `Saved (${store.woocommerce.consumerSecretMasked}) — enter to replace`
                  : "cs_..."
              }
              visible={reveal.wooSecret}
              onToggleVisible={() =>
                setReveal((prev) => ({ ...prev, wooSecret: !prev.wooSecret }))
              }
              onChange={(val) =>
                setWooForm((prev) => ({ ...prev, consumerSecret: val }))
              }
            />

            <SecretField
              label="Webhook Secret (optional)"
              value={wooForm.webhookSecret}
              placeholder={
                store.woocommerce.hasWebhookSecret
                  ? `Saved (${store.woocommerce.webhookSecretMasked}) — enter to replace`
                  : "Webhook HMAC secret"
              }
              visible={reveal.wooWebhook}
              onToggleVisible={() =>
                setReveal((prev) => ({ ...prev, wooWebhook: !prev.wooWebhook }))
              }
              onChange={(val) =>
                setWooForm((prev) => ({ ...prev, webhookSecret: val }))
              }
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy !== null}
                onClick={handleTestWoo}
              >
                <Activity className="h-3.5 w-3.5" />
                {busy === "test-woo" ? "Checking..." : "Test / Ping"}
              </Button>

              {store.woocommerce.status !== "disconnected" ? (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={busy !== null}
                  onClick={() => setConfirmDisconnect("woo")}
                >
                  <Unplug className="h-3.5 w-3.5" />
                  Disconnect
                </Button>
              ) : null}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={busy !== null}
            >
              <PlugZap className="h-3.5 w-3.5" />
              {busy === "save-woo" ? "Saving..." : "Save & Connect"}
            </Button>
          </div>
        </form>

        {/* SteadFast Card */}
        <form
          onSubmit={handleSaveSf}
          className="soft-panel flex flex-col justify-between rounded-2xl p-5"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  SteadFast Courier API
                </h2>
                <p className="text-[11px] text-slate-500">
                  Last check: {formatCheckTime(store.steadfast.lastCheckedAt)}
                </p>
              </div>
              {statusBadge(store.steadfast.status)}
            </div>

            {store.steadfast.lastError ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                {store.steadfast.lastError}
              </p>
            ) : null}

            {sfPing ? (
              <div
                className={`rounded-lg border px-3 py-2 text-[11px] ${
                  sfPing.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                <strong>Ping:</strong> {sfPing.message} ({sfPing.latencyMs} ms)
                {sfPing.balance !== null && sfPing.balance !== undefined
                  ? ` — Balance: ${store.currencySymbol}${sfPing.balance}`
                  : ""}
              </div>
            ) : null}

            <SecretField
              label="SteadFast API Key"
              value={sfForm.apiKey}
              placeholder="API key..."
              visible={reveal.sfKey}
              onToggleVisible={() =>
                setReveal((prev) => ({ ...prev, sfKey: !prev.sfKey }))
              }
              onChange={(val) =>
                setSfForm((prev) => ({ ...prev, apiKey: val }))
              }
            />

            <SecretField
              label="SteadFast Secret Key"
              value={sfForm.secretKey}
              placeholder={
                store.steadfast.hasSecretKey
                  ? `Saved (${store.steadfast.secretKeyMasked}) — enter to replace`
                  : "Secret key..."
              }
              visible={reveal.sfSecret}
              onToggleVisible={() =>
                setReveal((prev) => ({ ...prev, sfSecret: !prev.sfSecret }))
              }
              onChange={(val) =>
                setSfForm((prev) => ({ ...prev, secretKey: val }))
              }
            />

            <TextField
              fullWidth
              value={sfForm.baseUrl}
              onChange={(val) =>
                setSfForm((prev) => ({ ...prev, baseUrl: val }))
              }
            >
              <Label>API Base URL</Label>
              <Input placeholder="https://portal.packzy.com/api/v1" />
            </TextField>

            <div className="pt-1">
              <Switch
                isSelected={sfForm.autoBook}
                onChange={(checked) =>
                  setSfForm((prev) => ({ ...prev, autoBook: checked }))
                }
              >
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Label className="text-xs font-medium text-slate-700">
                    Auto-book parcel when order moves to Processing
                  </Label>
                </Switch.Content>
              </Switch>
              <p className="mt-1.5 text-[10px] leading-5 text-slate-500">
                {sfForm.autoBook
                  ? "Enabled: an order will be booked automatically when its status becomes Processing."
                  : "Disabled: changing an order to Processing will not book a SteadFast parcel."}{" "}
                Saved when you save SteadFast settings.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy !== null}
                onClick={handleTestSf}
              >
                <Activity className="h-3.5 w-3.5" />
                {busy === "test-sf" ? "Checking..." : "Test / Ping"}
              </Button>

              {store.steadfast.status !== "disconnected" ? (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={busy !== null}
                  onClick={() => setConfirmDisconnect("sf")}
                >
                  <Unplug className="h-3.5 w-3.5" />
                  Disconnect
                </Button>
              ) : null}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={busy !== null}
            >
              <PlugZap className="h-3.5 w-3.5" />
              {busy === "save-sf" ? "Saving..." : "Save & Connect"}
            </Button>
          </div>
        </form>
      </div>

      <DeleteDialog
        open={confirmDisconnect !== null}
        title={
          confirmDisconnect === "woo"
            ? "Disconnect WooCommerce?"
            : "Disconnect SteadFast?"
        }
        description="This marks the integration as disconnected until you reconnect or save credentials again."
        confirmLabel="Disconnect"
        busy={busy === "disconnect"}
        onClose={() => setConfirmDisconnect(null)}
        onConfirm={handleDisconnectConfirm}
      />
    </div>
  );
}
