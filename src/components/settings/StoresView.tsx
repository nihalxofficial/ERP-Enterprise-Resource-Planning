"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Input, Label, Modal, Switch, TextField } from "@heroui/react";
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  Plus,
  Save,
  Store,
  Unplug,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import {
  createStore,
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
    wordpressUsername: store.woocommerce.wordpressUsername,
    wordpressApplicationPassword: "",
  });
  const [reveal, setReveal] = useState({
    key: false,
    secret: false,
    webhook: false,
    wordpress: false,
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
      wordpressUsername: updated.woocommerce.wordpressUsername,
      wordpressApplicationPassword: "",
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
          wordpressUsername: form.wordpressUsername.trim(),
          ...(form.wordpressApplicationPassword.trim()
            ? {
                wordpressApplicationPassword:
                  form.wordpressApplicationPassword.trim(),
              }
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
      className="soft-panel flex h-full flex-col justify-between rounded-2xl p-5"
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

        <div className="space-y-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-3">
          <div>
            <p className="text-[11px] font-semibold text-slate-700">
              WordPress media uploads
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
              Used only to upload product images to the WordPress Media Library
              when creating or editing products. Saved here — no environment
              setup needed.
            </p>
          </div>
          <TextField
            fullWidth
            value={form.wordpressUsername}
            onChange={(val) =>
              setForm((prev) => ({ ...prev, wordpressUsername: val }))
            }
          >
            <Label>WordPress username</Label>
            <Input placeholder="wordpress-admin" />
          </TextField>
          <SecretField
            label="Application Password"
            value={form.wordpressApplicationPassword}
            placeholder={
              store.woocommerce.hasWordpressPassword
                ? `Saved (${store.woocommerce.wordpressPasswordMasked}) — enter to replace`
                : "xxxx xxxx xxxx xxxx"
            }
            visible={reveal.wordpress}
            onToggleVisible={() =>
              setReveal((prev) => ({ ...prev, wordpress: !prev.wordpress }))
            }
            onChange={(val) =>
              setForm((prev) => ({
                ...prev,
                wordpressApplicationPassword: val,
              }))
            }
          />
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
          <Save />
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
    pickupAddressId: store.steadfast.pickupAddressId ?? 1,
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
      pickupAddressId: updated.steadfast.pickupAddressId ?? 1,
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
          pickupAddressId: form.pickupAddressId,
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
      className="soft-panel flex h-full flex-col justify-between rounded-2xl p-5"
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

        <TextField
          fullWidth
          value={String(form.pickupAddressId)}
          onChange={(val) =>
            setForm((prev) => ({
              ...prev,
              pickupAddressId: Number(val) || 1,
            }))
          }
        >
          <Label>Pickup address ID</Label>
          <Input type="number" min={1} placeholder="1" />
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
          <Save />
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
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newStore, setNewStore] = useState({
    name: "",
    domain: "",
    consumerKey: "",
    consumerSecret: "",
    webhookSecret: "",
  });
  const [revealNew, setRevealNew] = useState({
    secret: false,
    webhook: false,
  });

  const onUpdated = (updated: StoreIntegrationItem) => {
    setStores((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const closeAdd = () => {
    setAddOpen(false);
    setNewStore({
      name: "",
      domain: "",
      consumerKey: "",
      consumerSecret: "",
      webhookSecret: "",
    });
    setRevealNew({ secret: false, webhook: false });
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStore.name.trim()) {
      toast.error("Enter a name for the new store.");
      return;
    }
    setCreating(true);
    try {
      const created = await createStore({
        name: newStore.name.trim(),
        domain: newStore.domain,
        woocommerce: {
          domain: newStore.domain,
          consumerKey: newStore.consumerKey,
          consumerSecret: newStore.consumerSecret,
          webhookSecret: newStore.webhookSecret,
          enabled: true,
        },
      });
      setStores((current) => [...current, created]);
      toast.success("WooCommerce store added. Configure it in its card.");
      closeAdd();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not add the store."));
    } finally {
      setCreating(false);
    }
  };

  const sfHost = [...stores].sort((a, b) => a.id - b.id)[0] ?? null;
  const connectedStores = stores.filter(
    (store) => Boolean(store.woocommerce.domain.trim()),
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Platform integrations
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Add any number of WooCommerce stores (ecommerce APIs). The navbar
          store selector chooses which Woo the site operates on. SteadFast is a
          separate shared courier service.
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Ecommerce stores · WooCommerce ({connectedStores.length})
          </h2>
          <Button
            type="button"
            variant="success"
            size="sm"
            onClick={() => setAddOpen(true)}
          >
            <Plus />
            Add Woo store
          </Button>
        </div>

        <div className="grid items-stretch gap-5 xl:grid-cols-2">
          {connectedStores.map((store) => (
            <WooCard key={store.id} store={store} onUpdated={onUpdated} />
          ))}
        </div>
        {connectedStores.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-white/60 px-4 py-6 text-center text-xs text-slate-500">
            No configured Woo store yet. Use “Add Woo store” to connect one.
          </p>
        ) : null}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Courier service · SteadFast
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            One SteadFast account shared across all Woo stores — independent of
            which store is selected.
          </p>
        </div>
        {sfHost ? (
          <div className="grid items-stretch gap-5 xl:grid-cols-2">
            <SteadfastCard store={sfHost} onUpdated={onUpdated} />
          </div>
        ) : null}
      </section>

      <Modal.Backdrop
        isOpen={addOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeAdd();
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[560px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Add WooCommerce store</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                The store name appears in the site-wide store selector.
              </p>
            </Modal.Header>
            <Modal.Body>
              <form
                id="add-woo-form"
                className="space-y-4"
                onSubmit={handleCreate}
              >
                <TextField
                  fullWidth
                  value={newStore.name}
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, name: val }))
                  }
                >
                  <Label>Store name (shown in the selector)</Label>
                  <Input placeholder="e.g. Second Shop" />
                </TextField>
                <TextField
                  fullWidth
                  value={newStore.domain}
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, domain: val }))
                  }
                >
                  <Label>WooCommerce Store URL</Label>
                  <Input placeholder="https://secondstore.com" />
                </TextField>
                <SecretField
                  label="Consumer Key"
                  value={newStore.consumerKey}
                  placeholder="ck_..."
                  visible
                  onToggleVisible={() => undefined}
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, consumerKey: val }))
                  }
                />
                <SecretField
                  label="Consumer Secret"
                  value={newStore.consumerSecret}
                  placeholder="cs_..."
                  visible={revealNew.secret}
                  onToggleVisible={() =>
                    setRevealNew((prev) => ({
                      ...prev,
                      secret: !prev.secret,
                    }))
                  }
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, consumerSecret: val }))
                  }
                />
                <SecretField
                  label="Webhook Secret (optional)"
                  value={newStore.webhookSecret}
                  placeholder="Webhook HMAC secret"
                  visible={revealNew.webhook}
                  onToggleVisible={() =>
                    setRevealNew((prev) => ({
                      ...prev,
                      webhook: !prev.webhook,
                    }))
                  }
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, webhookSecret: val }))
                  }
                />
              </form>
            </Modal.Body>
            <Modal.Footer>
              <Button type="button" variant="tertiary" onClick={closeAdd}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="add-woo-form"
                variant="success"
                isPending={creating}
              >
                <Plus />
                Add store
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}


