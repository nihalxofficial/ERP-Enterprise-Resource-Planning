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
import { getErrorMessage } from "@/lib/core/errors";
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

function WooCard({
  store,
  onUpdated,
}: {
  store: StoreIntegrationItem;
  onUpdated: (updated: StoreIntegrationItem) => void;
}) {
  const [name, setName] = useState(store.name);
  const [form, setForm] = useState({
    domain: store.woocommerce.domain,
    consumerKey: store.woocommerce.consumerKey,
    consumerSecret: "",
    webhookSecret: "",
  });
  const [reveal, setReveal] = useState({
    key: false,
    secret: false,
    webhook: false,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [ping, setPing] = useState<ConnectionTestResult | null>(null);
  const [confirm, setConfirm] = useState(false);

  const sync = (updated: StoreIntegrationItem) => {
    setName(updated.name);
    setForm({
      domain: updated.woocommerce.domain,
      consumerKey: updated.woocommerce.consumerKey,
      consumerSecret: "",
      webhookSecret: "",
    });
    onUpdated(updated);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("save");
    try {
      const updated = await updateStore(store.id, {
        name: name.trim() || store.name,
        domain: form.domain,
        woocommerce: {
          domain: form.domain,
          consumerKey: form.consumerKey,
          ...(form.consumerSecret.trim()
            ? { consumerSecret: form.consumerSecret.trim() }
            : {}),
          ...(form.webhookSecret.trim()
            ? { webhookSecret: form.webhookSecret.trim() }
            : {}),
          enabled: true,
        },
      });
      sync(updated);
      toast.success(`${updated.name} credentials saved.`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save WooCommerce."));
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const result = await testWooCommerceConnection(store.id);
      setPing(result);
      if (result.ok) {
        toast.success(`WooCommerce connected (${result.latencyMs} ms).`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "WooCommerce test failed."));
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    setBusy("disconnect");
    try {
      const updated = await disconnectWooCommerce(store.id);
      sync(updated);
      setPing(null);
      setConfirm(false);
      toast.success("WooCommerce disconnected.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Disconnect failed."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <form
      onSubmit={save}
      className="soft-panel flex flex-col justify-between rounded-2xl p-5"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              WooCommerce API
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

        {ping ? (
          <div
            className={`rounded-lg border px-3 py-2 text-[11px] ${
              ping.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <strong>Ping:</strong> {ping.message} ({ping.latencyMs} ms)
          </div>
        ) : null}

        <TextField fullWidth value={name} onChange={setName}>
          <Label>Store name (shown in the store selector)</Label>
          <Input placeholder="e.g. Main Shop" />
        </TextField>

        <TextField
          fullWidth
          value={form.domain}
          onChange={(val) => setForm((prev) => ({ ...prev, domain: val }))}
        >
          <Label>WooCommerce Store URL</Label>
          <Input placeholder="https://yourstore.com" />
        </TextField>

        <SecretField
          label="Consumer Key"
          value={form.consumerKey}
          placeholder="ck_..."
          visible={reveal.key}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, key: !prev.key }))
          }
          onChange={(val) =>
            setForm((prev) => ({ ...prev, consumerKey: val }))
          }
        />

        <SecretField
          label="Consumer Secret"
          value={form.consumerSecret}
          placeholder={
            store.woocommerce.hasConsumerSecret
              ? `Saved (${store.woocommerce.consumerSecretMasked}) — enter to replace`
              : "cs_..."
          }
          visible={reveal.secret}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, secret: !prev.secret }))
          }
          onChange={(val) =>
            setForm((prev) => ({ ...prev, consumerSecret: val }))
          }
        />

        <SecretField
          label="Webhook Secret (optional)"
          value={form.webhookSecret}
          placeholder={
            store.woocommerce.hasWebhookSecret
              ? `Saved (${store.woocommerce.webhookSecretMasked}) — enter to replace`
              : "Webhook HMAC secret"
          }
          visible={reveal.webhook}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, webhook: !prev.webhook }))
          }
          onChange={(val) =>
            setForm((prev) => ({ ...prev, webhookSecret: val }))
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
            onClick={test}
          >
            <Activity className="h-3.5 w-3.5" />
            {busy === "test" ? "Checking..." : "Test / Ping"}
          </Button>
          {store.woocommerce.status !== "disconnected" ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busy !== null}
              onClick={() => setConfirm(true)}
            >
              <Unplug className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          ) : null}
        </div>
        <Button type="submit" variant="primary" size="sm" disabled={busy !== null}>
          <PlugZap className="h-3.5 w-3.5" />
          {busy === "save" ? "Saving..." : "Save & Connect"}
        </Button>
      </div>

      <DeleteDialog
        open={confirm}
        title="Disconnect WooCommerce?"
        description="This marks the integration as disconnected until you save valid credentials again."
        confirmLabel="Disconnect"
        busy={busy === "disconnect"}
        onClose={() => setConfirm(false)}
        onConfirm={disconnect}
      />
    </form>
  );
}

function SteadfastCard({
  store,
  onUpdated,
}: {
  store: StoreIntegrationItem;
  onUpdated: (updated: StoreIntegrationItem) => void;
}) {
  const [name, setName] = useState(store.steadfast.name || store.name);
  const [form, setForm] = useState({
    apiKey: store.steadfast.apiKey,
    secretKey: "",
    webhookToken: "",
    baseUrl: store.steadfast.baseUrl,
    autoBook: store.steadfast.autoBook,
  });
  const [reveal, setReveal] = useState({
    key: false,
    secret: false,
    webhook: false,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [ping, setPing] = useState<ConnectionTestResult | null>(null);
  const [confirm, setConfirm] = useState(false);

  const sync = (updated: StoreIntegrationItem) => {
    setName(updated.steadfast.name || updated.name);
    setForm({
      apiKey: updated.steadfast.apiKey,
      secretKey: "",
      webhookToken: "",
      baseUrl: updated.steadfast.baseUrl,
      autoBook: updated.steadfast.autoBook,
    });
    onUpdated(updated);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("save");
    try {
      const updated = await updateStore(store.id, {
        steadfast: {
          name: name.trim() || store.steadfast.name || store.name,
          apiKey: form.apiKey,
          ...(form.secretKey.trim()
            ? { secretKey: form.secretKey.trim() }
            : {}),
          ...(form.webhookToken.trim()
            ? { webhookToken: form.webhookToken.trim() }
            : {}),
          baseUrl: form.baseUrl,
          autoBook: form.autoBook,
          enabled: true,
        },
      });
      sync(updated);
      toast.success("SteadFast credentials saved.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save SteadFast."));
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const result = await testSteadfastConnection(store.id);
      setPing(result);
      if (result.ok) {
        toast.success(`SteadFast connected (${result.latencyMs} ms).`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "SteadFast test failed."));
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    setBusy("disconnect");
    try {
      const updated = await disconnectSteadfast(store.id);
      sync(updated);
      setPing(null);
      setConfirm(false);
      toast.success("SteadFast disconnected.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Disconnect failed."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <form
      onSubmit={save}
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

        {ping ? (
          <div
            className={`rounded-lg border px-3 py-2 text-[11px] ${
              ping.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <strong>Ping:</strong> {ping.message} ({ping.latencyMs} ms)
            {ping.balance !== null && ping.balance !== undefined
              ? ` — Balance: ${store.currencySymbol}${ping.balance}`
              : ""}
          </div>
        ) : null}

        <TextField fullWidth value={name} onChange={setName}>
          <Label>Display name</Label>
          <Input placeholder="e.g. SteadFast Account" />
        </TextField>

        <SecretField
          label="SteadFast API Key"
          value={form.apiKey}
          placeholder="API key..."
          visible={reveal.key}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, key: !prev.key }))
          }
          onChange={(val) => setForm((prev) => ({ ...prev, apiKey: val }))}
        />

        <SecretField
          label="SteadFast Secret Key"
          value={form.secretKey}
          placeholder={
            store.steadfast.hasSecretKey
              ? `Saved (${store.steadfast.secretKeyMasked}) — enter to replace`
              : "Secret key..."
          }
          visible={reveal.secret}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, secret: !prev.secret }))
          }
          onChange={(val) =>
            setForm((prev) => ({ ...prev, secretKey: val }))
          }
        />

        <SecretField
          label="Webhook Token"
          value={form.webhookToken}
          placeholder={
            store.steadfast.hasWebhookToken
              ? `Saved (${store.steadfast.webhookTokenMasked}) — enter to replace`
              : "Webhook verification token"
          }
          visible={reveal.webhook}
          onToggleVisible={() =>
            setReveal((prev) => ({ ...prev, webhook: !prev.webhook }))
          }
          onChange={(val) =>
            setForm((prev) => ({ ...prev, webhookToken: val }))
          }
        />

        <TextField
          fullWidth
          value={form.baseUrl}
          onChange={(val) => setForm((prev) => ({ ...prev, baseUrl: val }))}
        >
          <Label>API Base URL</Label>
          <Input placeholder="https://portal.packzy.com/api/v1" />
        </TextField>

        <div className="pt-1">
          <Switch
            isSelected={form.autoBook}
            onChange={(checked) =>
              setForm((prev) => ({ ...prev, autoBook: checked }))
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
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy !== null}
            onClick={test}
          >
            <Activity className="h-3.5 w-3.5" />
            {busy === "test" ? "Checking..." : "Test / Ping"}
          </Button>
          {store.steadfast.status !== "disconnected" ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={busy !== null}
              onClick={() => setConfirm(true)}
            >
              <Unplug className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          ) : null}
        </div>
        <Button type="submit" variant="primary" size="sm" disabled={busy !== null}>
          <PlugZap className="h-3.5 w-3.5" />
          {busy === "save" ? "Saving..." : "Save & Connect"}
        </Button>
      </div>

      <DeleteDialog
        open={confirm}
        title="Disconnect SteadFast?"
        description="This marks the integration as disconnected until you save valid credentials again."
        confirmLabel="Disconnect"
        busy={busy === "disconnect"}
        onClose={() => setConfirm(false)}
        onConfirm={disconnect}
      />
    </form>
  );
}

export default function StoresView({
  initialData,
}: {
  initialData: StoresPageData;
}) {
  const [stores, setStores] = useState(initialData.stores);

  const onUpdated = (updated: StoreIntegrationItem) => {
    setStores((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const wooStores = stores.slice(0, 2);
  const primary = stores[0] ?? null;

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
          Two WooCommerce accounts and one shared SteadFast account. Both Woo
          stores are usable; the store selector chooses which Woo the site
          operates on.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {wooStores.map((store) => (
          <WooCard key={store.id} store={store} onUpdated={onUpdated} />
        ))}
      </div>

      {primary ? (
        <SteadfastCard store={primary} onUpdated={onUpdated} />
      ) : null}
    </div>
  );
}
