"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Input, Label, Modal, Switch, TextField } from "@heroui/react";
import {
  Activity,
  CheckCircle2,
  PlugZap,
  Plus,
  Store,
  Trash2,
  Unplug,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import {
  activateStore,
  createStore,
  deleteStore,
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

export default function StoresView({
  initialData,
}: {
  initialData: StoresPageData;
}) {
  const [stores, setStores] = useState<StoreIntegrationItem[]>(
    initialData.stores,
  );
  const [selectedId, setSelectedId] = useState<number>(
    initialData.activeStoreId ?? initialData.stores[0]?.id ?? 0,
  );

  const selected =
    stores.find((item) => item.id === selectedId) ?? stores[0] ?? null;

  const [generalForm, setGeneralForm] = useState(() => ({
    name: selected?.name ?? "",
    currency: selected?.currency ?? "BDT",
    currencySymbol: selected?.currencySymbol ?? "৳",
    timeZone: selected?.timeZone ?? "Asia/Dhaka",
  }));

  const [wooForm, setWooForm] = useState(() => ({
    domain: selected?.woocommerce.domain ?? "",
    consumerKey: selected?.woocommerce.consumerKey ?? "",
    consumerSecret: "",
    webhookSecret: "",
  }));

  const [sfForm, setSfForm] = useState(() => ({
    apiKey: selected?.steadfast.apiKey ?? "",
    secretKey: "",
    baseUrl:
      selected?.steadfast.baseUrl ?? "https://portal.packzy.com/api/v1",
    autoBook: selected?.steadfast.autoBook ?? true,
  }));

  const [busy, setBusy] = useState<string | null>(null);
  const [wooPing, setWooPing] = useState<ConnectionTestResult | null>(null);
  const [sfPing, setSfPing] = useState<ConnectionTestResult | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newStore, setNewStore] = useState({
    name: "",
    domain: "",
    currency: "BDT",
    currencySymbol: "৳",
    timeZone: "Asia/Dhaka",
    isActive: false,
  });

  const [confirmAction, setConfirmAction] = useState<
    | { type: "delete-store"; store: StoreIntegrationItem }
    | { type: "disconnect-woo"; store: StoreIntegrationItem }
    | { type: "disconnect-sf"; store: StoreIntegrationItem }
    | null
  >(null);

  const syncFormsFromStore = (store: StoreIntegrationItem) => {
    setGeneralForm({
      name: store.name,
      currency: store.currency,
      currencySymbol: store.currencySymbol,
      timeZone: store.timeZone,
    });
    setWooForm({
      domain: store.woocommerce.domain,
      consumerKey: store.woocommerce.consumerKey,
      consumerSecret: "",
      webhookSecret: "",
    });
    setSfForm({
      apiKey: store.steadfast.apiKey,
      secretKey: "",
      baseUrl: store.steadfast.baseUrl,
      autoBook: store.steadfast.autoBook,
    });
    setWooPing(null);
    setSfPing(null);
  };

  const replaceStore = (updated: StoreIntegrationItem) => {
    setStores((prev) =>
      prev.map((item) => {
        if (item.id === updated.id) return updated;
        if (updated.isActive) return { ...item, isActive: false };
        return item;
      }),
    );
    if (updated.id === selectedId) {
      syncFormsFromStore(updated);
    }
  };

  const handleSelectStore = (store: StoreIntegrationItem) => {
    setSelectedId(store.id);
    syncFormsFromStore(store);
  };

  const handleActivate = async (store: StoreIntegrationItem) => {
    setBusy(`activate-${store.id}`);
    try {
      const updated = await activateStore(store.id);
      replaceStore(updated);
      toast.success(`"${updated.name}" is now the active ERP store.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not activate store.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy("save-general");
    try {
      const updated = await updateStore(selected.id, generalForm);
      replaceStore(updated);
      toast.success("Store settings saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save settings.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleSaveWoo = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy("save-woo");
    try {
      const updated = await updateStore(selected.id, {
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
      replaceStore(updated);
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
    if (!selected) return;
    setBusy("test-woo");
    try {
      const result = await testWooCommerceConnection(selected.id);
      setWooPing(result);
      setStores((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                woocommerce: {
                  ...item.woocommerce,
                  status: result.status,
                  lastError: result.ok ? null : result.message,
                  lastCheckedAt: result.checkedAt,
                },
              }
            : item,
        ),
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
    if (!selected) return;
    setBusy("save-sf");
    try {
      const updated = await updateStore(selected.id, {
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
      replaceStore(updated);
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
    if (!selected) return;
    setBusy("test-sf");
    try {
      const result = await testSteadfastConnection(selected.id);
      setSfPing(result);
      setStores((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                steadfast: {
                  ...item.steadfast,
                  status: result.status,
                  lastError: result.ok ? null : result.message,
                  lastCheckedAt: result.checkedAt,
                },
              }
            : item,
        ),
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

  const handleCreateStore = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStore.name.trim()) {
      toast.error("Store name is required.");
      return;
    }
    setBusy("create-store");
    try {
      const created = await createStore({
        name: newStore.name.trim(),
        domain: newStore.domain.trim(),
        currency: newStore.currency.trim() || "BDT",
        currencySymbol: newStore.currencySymbol.trim() || "৳",
        timeZone: newStore.timeZone.trim() || "Asia/Dhaka",
        isActive: newStore.isActive,
        woocommerce: { domain: newStore.domain.trim(), enabled: false },
        steadfast: { enabled: false },
      });
      setStores((prev) => {
        const base = created.isActive
          ? prev.map((s) => ({ ...s, isActive: false }))
          : prev;
        return [...base, created];
      });
      setSelectedId(created.id);
      syncFormsFromStore(created);
      setCreateOpen(false);
      setNewStore({
        name: "",
        domain: "",
        currency: "BDT",
        currencySymbol: "৳",
        timeZone: "Asia/Dhaka",
        isActive: false,
      });
      toast.success(`Store "${created.name}" created.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create store.",
      );
    } finally {
      setBusy(null);
    }
  };

  const handleConfirmDialog = async () => {
    if (!confirmAction) return;
    setBusy("confirm");
    try {
      if (confirmAction.type === "delete-store") {
        await deleteStore(confirmAction.store.id);
        const remaining = stores.filter((s) => s.id !== confirmAction.store.id);
        setStores(remaining);
        if (remaining[0]) {
          setSelectedId(remaining[0].id);
          syncFormsFromStore(remaining[0]);
        }
        toast.success(`Store "${confirmAction.store.name}" deleted.`);
      } else if (confirmAction.type === "disconnect-woo") {
        const updated = await disconnectWooCommerce(confirmAction.store.id);
        replaceStore(updated);
        toast.success("WooCommerce disconnected.");
      } else if (confirmAction.type === "disconnect-sf") {
        const updated = await disconnectSteadfast(confirmAction.store.id);
        replaceStore(updated);
        toast.success("SteadFast disconnected.");
      }
      setConfirmAction(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Store management
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Configure multiple stores, WooCommerce & SteadFast credentials, and
            verify live API connections.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="h-3.5 w-3.5" />
          Add store
        </Button>
      </div>

      {/* Store Switcher Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => {
          const isSelected = store.id === selected?.id;
          return (
            <div
              key={store.id}
              className={`soft-panel rounded-2xl p-4 transition ${
                isSelected
                  ? "border-indigo-400 ring-1 ring-indigo-200"
                  : "hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectStore(store)}
                  className="text-left"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {store.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {store.woocommerce.domain || store.domain || "No URL set"}
                  </p>
                </button>

                {store.isActive ? (
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[9px] font-bold uppercase text-indigo-700">
                    Active
                  </span>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={busy !== null}
                    onClick={() => handleActivate(store)}
                  >
                    Set active
                  </Button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[10px]">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">
                    Woo:{" "}
                    <strong
                      className={
                        store.woocommerce.status === "connected"
                          ? "text-emerald-700"
                          : store.woocommerce.status === "error"
                            ? "text-rose-600"
                            : "text-slate-500"
                      }
                    >
                      {store.woocommerce.status}
                    </strong>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">
                    SF:{" "}
                    <strong
                      className={
                        store.steadfast.status === "connected"
                          ? "text-emerald-700"
                          : store.steadfast.status === "error"
                            ? "text-rose-600"
                            : "text-slate-500"
                      }
                    >
                      {store.steadfast.status}
                    </strong>
                  </span>
                </div>

                {stores.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Delete ${store.name}`}
                    onClick={() =>
                      setConfirmAction({ type: "delete-store", store })
                    }
                    className="text-slate-400 transition hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {selected ? (
        <div className="space-y-5">
          {/* General Store Settings */}
          <form
            onSubmit={handleSaveGeneral}
            className="soft-panel rounded-2xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  General store settings
                </h2>
                <p className="text-[11px] text-slate-500">
                  Display name, currency, symbol, and timezone for{" "}
                  <strong>{selected.name}</strong>.
                </p>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={busy !== null}
              >
                {busy === "save-general" ? "Saving..." : "Save general"}
              </Button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <TextField
                fullWidth
                value={generalForm.name}
                onChange={(val) =>
                  setGeneralForm((prev) => ({ ...prev, name: val }))
                }
              >
                <Label>Store name</Label>
                <Input placeholder="Primary Store" />
              </TextField>

              <TextField
                fullWidth
                value={generalForm.currency}
                onChange={(val) =>
                  setGeneralForm((prev) => ({ ...prev, currency: val }))
                }
              >
                <Label>Currency code</Label>
                <Input placeholder="BDT" />
              </TextField>

              <TextField
                fullWidth
                value={generalForm.currencySymbol}
                onChange={(val) =>
                  setGeneralForm((prev) => ({ ...prev, currencySymbol: val }))
                }
              >
                <Label>Currency symbol</Label>
                <Input placeholder="৳" />
              </TextField>

              <TextField
                fullWidth
                value={generalForm.timeZone}
                onChange={(val) =>
                  setGeneralForm((prev) => ({ ...prev, timeZone: val }))
                }
              >
                <Label>Timezone</Label>
                <Input placeholder="Asia/Dhaka" />
              </TextField>
            </div>
          </form>

          {/* WooCommerce + SteadFast Grid */}
          <div className="grid gap-5 lg:grid-cols-2">
            {/* WooCommerce Integration */}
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
                      Last check:{" "}
                      {formatCheckTime(selected.woocommerce.lastCheckedAt)}
                    </p>
                  </div>
                  {statusBadge(selected.woocommerce.status)}
                </div>

                {selected.woocommerce.lastError ? (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                    {selected.woocommerce.lastError}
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
                    <strong>Ping:</strong> {wooPing.message} ({wooPing.latencyMs}{" "}
                    ms)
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

                <TextField
                  fullWidth
                  value={wooForm.consumerKey}
                  onChange={(val) =>
                    setWooForm((prev) => ({ ...prev, consumerKey: val }))
                  }
                >
                  <Label>Consumer Key</Label>
                  <Input placeholder="ck_..." />
                </TextField>

                <TextField
                  fullWidth
                  type="password"
                  value={wooForm.consumerSecret}
                  onChange={(val) =>
                    setWooForm((prev) => ({ ...prev, consumerSecret: val }))
                  }
                >
                  <Label>Consumer Secret</Label>
                  <Input
                    placeholder={
                      selected.woocommerce.hasConsumerSecret
                        ? `Saved (${selected.woocommerce.consumerSecretMasked}) — enter to replace`
                        : "cs_..."
                    }
                  />
                </TextField>

                <TextField
                  fullWidth
                  type="password"
                  value={wooForm.webhookSecret}
                  onChange={(val) =>
                    setWooForm((prev) => ({ ...prev, webhookSecret: val }))
                  }
                >
                  <Label>Webhook Secret (optional)</Label>
                  <Input
                    placeholder={
                      selected.woocommerce.hasWebhookSecret
                        ? `Saved (${selected.woocommerce.webhookSecretMasked}) — enter to replace`
                        : "Webhook HMAC secret"
                    }
                  />
                </TextField>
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

                  {selected.woocommerce.status !== "disconnected" ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() =>
                        setConfirmAction({
                          type: "disconnect-woo",
                          store: selected,
                        })
                      }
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

            {/* SteadFast Integration */}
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
                      Last check:{" "}
                      {formatCheckTime(selected.steadfast.lastCheckedAt)}
                    </p>
                  </div>
                  {statusBadge(selected.steadfast.status)}
                </div>

                {selected.steadfast.lastError ? (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                    {selected.steadfast.lastError}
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
                    <strong>Ping:</strong> {sfPing.message} ({sfPing.latencyMs}{" "}
                    ms)
                    {sfPing.balance !== null && sfPing.balance !== undefined
                      ? ` — Balance: ${selected.currencySymbol}${sfPing.balance}`
                      : ""}
                  </div>
                ) : null}

                <TextField
                  fullWidth
                  value={sfForm.apiKey}
                  onChange={(val) =>
                    setSfForm((prev) => ({ ...prev, apiKey: val }))
                  }
                >
                  <Label>SteadFast API Key</Label>
                  <Input placeholder="API key..." />
                </TextField>

                <TextField
                  fullWidth
                  type="password"
                  value={sfForm.secretKey}
                  onChange={(val) =>
                    setSfForm((prev) => ({ ...prev, secretKey: val }))
                  }
                >
                  <Label>SteadFast Secret Key</Label>
                  <Input
                    placeholder={
                      selected.steadfast.hasSecretKey
                        ? `Saved (${selected.steadfast.secretKeyMasked}) — enter to replace`
                        : "Secret key..."
                    }
                  />
                </TextField>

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
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-xs font-medium text-slate-700">
                      Auto-book parcel when order moves to Processing
                    </Label>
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
                    onClick={handleTestSf}
                  >
                    <Activity className="h-3.5 w-3.5" />
                    {busy === "test-sf" ? "Checking..." : "Test / Ping"}
                  </Button>

                  {selected.steadfast.status !== "disconnected" ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() =>
                        setConfirmAction({
                          type: "disconnect-sf",
                          store: selected,
                        })
                      }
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
        </div>
      ) : null}

      {/* Add Store Modal */}
      <Modal.Backdrop
        isOpen={createOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setCreateOpen(false);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[480px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Add new store</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                Create a store profile, then configure its WooCommerce and
                SteadFast keys.
              </p>
            </Modal.Header>

            <Modal.Body>
              <form
                id="create-store-form"
                className="space-y-4"
                onSubmit={handleCreateStore}
              >
                <TextField
                  fullWidth
                  value={newStore.name}
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, name: val }))
                  }
                >
                  <Label>Store name</Label>
                  <Input placeholder="e.g. Dhaka Flagship Store" />
                </TextField>

                <TextField
                  fullWidth
                  value={newStore.domain}
                  onChange={(val) =>
                    setNewStore((prev) => ({ ...prev, domain: val }))
                  }
                >
                  <Label>Store URL (optional)</Label>
                  <Input placeholder="https://shop.example.com" />
                </TextField>

                <div className="grid grid-cols-2 gap-3">
                  <TextField
                    fullWidth
                    value={newStore.currency}
                    onChange={(val) =>
                      setNewStore((prev) => ({ ...prev, currency: val }))
                    }
                  >
                    <Label>Currency</Label>
                    <Input placeholder="BDT" />
                  </TextField>

                  <TextField
                    fullWidth
                    value={newStore.currencySymbol}
                    onChange={(val) =>
                      setNewStore((prev) => ({ ...prev, currencySymbol: val }))
                    }
                  >
                    <Label>Symbol</Label>
                    <Input placeholder="৳" />
                  </TextField>
                </div>

                <Switch
                  isSelected={newStore.isActive}
                  onChange={(checked) =>
                    setNewStore((prev) => ({ ...prev, isActive: checked }))
                  }
                >
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Label className="text-xs font-medium text-slate-700">
                    Set as active ERP store immediately
                  </Label>
                </Switch>
              </form>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="create-store-form"
                variant="primary"
                size="sm"
                disabled={busy !== null}
              >
                {busy === "create-store" ? "Creating..." : "Create store"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <DeleteDialog
        open={confirmAction !== null}
        title={
          confirmAction?.type === "delete-store"
            ? `Delete "${confirmAction.store.name}"?`
            : confirmAction?.type === "disconnect-woo"
              ? "Disconnect WooCommerce?"
              : "Disconnect SteadFast?"
        }
        description={
          confirmAction?.type === "delete-store"
            ? "This removes the store profile and its saved integration credentials."
            : "This marks the integration as disconnected until you reconnect or save credentials again."
        }
        confirmLabel={
          confirmAction?.type === "delete-store" ? "Delete store" : "Disconnect"
        }
        busy={busy === "confirm"}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmDialog}
      />
    </div>
  );
}
