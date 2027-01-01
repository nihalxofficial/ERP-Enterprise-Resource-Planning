"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Chip, Input, Label, Modal, SearchField, TextField } from "@heroui/react";
import { ArrowLeft, Camera, PackageCheck, ScanBarcode } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { scanParcel } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import { useBarcodeScanner } from "@/lib/useBarcodeScanner";
import type {
  DashboardRangeKey,
  ReturnLineCandidate,
  ScanHistoryPageData,
  ScanResult,
} from "@/types";

const RANGE_OPTIONS: Array<{ value: DashboardRangeKey; label: string }> = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CourierScanView({
  history,
  initialCode = "",
}: {
  history: ScanHistoryPageData;
  initialCode?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const keyTimesRef = useRef<number[]>([]);
  const scanQueueRef = useRef<Array<{ code: string; device: string }>>([]);
  const drainingRef = useRef(false);
  const [code, setCode] = useState(initialCode);
  const [scanning, setScanning] = useState(false);
  const [latest, setLatest] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(history.filters.q);
  const [partialPrompt, setPartialPrompt] = useState<{
    code: string;
    device: string;
    candidates: ReturnLineCandidate[];
    quantities: Record<number, number>;
  } | null>(null);

  const refocus = () => {
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  useEffect(() => {
    if (initialCode) setCode(initialCode);
  }, [initialCode]);

  useEffect(() => {
    refocus();
  }, []);

  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    const record = () => {
      keyTimesRef.current.push(Date.now());
      if (keyTimesRef.current.length > 64) keyTimesRef.current.shift();
    };
    element.addEventListener("keydown", record);
    return () => element.removeEventListener("keydown", record);
  }, []);

  const navigate = (next: {
    q: string;
    range: DashboardRangeKey;
    page: number;
  }) => {
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.range !== "today") params.set("range", next.range);
    if (next.page > 1) params.set("page", String(next.page));
    const query = params.toString();
    startTransition(() => {
      router.push(`/courier/scan${query ? `?${query}` : ""}`);
    });
  };

  const formatRestockToast = (result: ScanResult) => {
    const summary = result.items
      .map(
        (item) =>
          `${item.name}${item.size ? ` ${item.size}` : ""} +${item.quantity}`,
      )
      .join(", ");
    const storePrefix = result.storeName ? `[${result.storeName}] ` : "";
    return `${storePrefix}Restocked: ${summary}`;
  };

  const drainQueue = async () => {
    if (drainingRef.current) return;
    drainingRef.current = true;
    setScanning(true);
    try {
      while (scanQueueRef.current.length > 0) {
        const next = scanQueueRef.current.shift()!;
        setError("");
        try {
          const result = await scanParcel(next.code, next.device);
          if (result.requiresSelection && result.candidates) {
            setPartialPrompt({
              code: next.code,
              device: next.device,
              candidates: result.candidates,
              quantities: Object.fromEntries(
                result.candidates.map((c) => [c.lineItemId, c.outQty]),
              ),
            });
            setCode("");
            break;
          }
          setLatest(result);
          setCode("");
          toast.success(formatRestockToast(result));
          startTransition(() => router.refresh());
        } catch (requestError) {
          setLatest(null);
          const message = getErrorMessage(requestError, "Scan failed.");
          setError(message);
          toast.error(message);
          setCode("");
        }
      }
    } finally {
      drainingRef.current = false;
      setScanning(false);
      refocus();
    }
  };

  const runScan = async (raw: string, device: string) => {
    const value = raw.trim();
    if (!value) {
      refocus();
      return;
    }
    scanQueueRef.current.push({ code: value, device });
    setCode("");
    refocus();
    void drainQueue();
  };

  const submitPartialReturn = async () => {
    if (!partialPrompt) return;
    const items = partialPrompt.candidates
      .map((c) => ({
        lineItemId: c.lineItemId,
        quantity: Math.min(
          c.outQty,
          Math.max(0, Math.round(partialPrompt.quantities[c.lineItemId] ?? 0)),
        ),
      }))
      .filter((i) => i.quantity > 0);
    if (items.length === 0) {
      toast.error("Select at least 1 returned item.");
      return;
    }
    setScanning(true);
    try {
      const result = await scanParcel(
        partialPrompt.code,
        partialPrompt.device,
        items,
      );
      setLatest(result);
      setPartialPrompt(null);
      toast.success(formatRestockToast(result));
      startTransition(() => router.refresh());
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Partial return failed.");
      setError(message);
      toast.error(message);
    } finally {
      setScanning(false);
      refocus();
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    // A hardware scanner types a burst far faster than a human. Use the
    // actual keystroke speed so the device column tells the truth.
    const times = keyTimesRef.current;
    let device = "Manual entry";
    if (times.length >= 3) {
      let total = 0;
      for (let index = 1; index < times.length; index += 1) {
        total += times[index] - times[index - 1];
      }
      if (total / (times.length - 1) <= 45) device = "Barcode scanner";
    }
    keyTimesRef.current = [];
    void runScan(code, device);
  };

  // Real USB/Bluetooth scanner: works even when focus is not on the input.
  useBarcodeScanner((scanned) => {
    void runScan(scanned, "Barcode scanner");
  });

  const runScanRef = useRef(runScan);
  runScanRef.current = runScan;

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraStarting, setCameraStarting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError("");
    setCameraOpen(true);
    setCameraStarting(true);

    try {
      const Detector = (
        window as unknown as {
          BarcodeDetector?: {
            new (options?: { formats?: string[] }): {
              detect: (source: CanvasImageSource) => Promise<
                Array<{ rawValue: string }>
              >;
            };
            getSupportedFormats?: () => Promise<string[]>;
          };
        }
      ).BarcodeDetector;

      if (!Detector) {
        setCameraError(
          "Camera scanning isn't supported in this browser. Use Chrome on Android, or a Bluetooth/USB scanner.",
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }

      const preferred = [
        "code_128",
        "code_39",
        "code_93",
        "codabar",
        "ean_13",
        "ean_8",
        "itf",
        "qr_code",
        "upc_a",
        "upc_e",
      ];
      let formats = preferred;
      try {
        const supported = await Detector.getSupportedFormats?.();
        if (Array.isArray(supported) && supported.length > 0) {
          formats = preferred.filter((format) => supported.includes(format));
        }
      } catch {
        // Use the default preferred formats.
      }

      const detector = new Detector({ formats: formats.length ? formats : undefined });

      timerRef.current = window.setInterval(async () => {
        const video = videoRef.current;
        if (!video || video.readyState < 2) return;
        try {
          const codes = await detector.detect(video);
          const raw = codes?.[0]?.rawValue?.trim();
          if (raw) {
            stopCamera();
            setCameraOpen(false);
            void runScanRef.current(raw, "Camera");
          }
        } catch {
          // Keep scanning on transient decode errors.
        }
      }, 250);
    } catch {
      setCameraError(
        "Camera permission was denied or no camera is available.",
      );
    } finally {
      setCameraStarting(false);
    }
  };

  const closeCamera = () => {
    stopCamera();
    setCameraOpen(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <Button variant="ghost" size="sm" href="/courier">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Return barcode scan
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Scan a return parcel barcode (USB/Bluetooth keyboard wedge). Press
          Enter to confirm — products are restocked automatically.
        </p>
      </div>

      <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
        Scanner ready — you can scan anywhere on this page
      </div>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField name="code" value={code} onChange={setCode}>
              <Label>Scan barcode (Consignment / Tracking / Invoice)</Label>
              <Input
                ref={inputRef}
                autoFocus
                autoComplete="off"
                placeholder="Ready to scan…"
              />
            </TextField>
          </div>
          <Button type="submit" variant="warning" isPending={scanning}>
            <ScanBarcode />
            Scan &amp; Restock
          </Button>
          <Button
            type="button"
            variant="info"
            isPending={cameraStarting}
            onClick={startCamera}
          >
            <Camera />
            Camera scan
          </Button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {latest && (
        <div className="rounded-2xl border border-emerald-200 bg-white/90 p-5 soft-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <PackageCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-xs font-bold text-slate-900">
                  {latest.consignmentId || latest.trackingCode || latest.invoice}
                </p>
                <p className="text-[11px] text-slate-500">
                  Order{" "}
                  {latest.orderId ? (
                    <Link
                      href={`/orders/${latest.orderId}`}
                      className="text-indigo-600 hover:underline"
                    >
                      #{latest.orderId}
                    </Link>
                  ) : (
                    "—"
                  )}{" "}
                  · {formatTime(latest.scannedAt)} · {latest.scannedBy} ·{" "}
                  {latest.device}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {latest.storeName && (
                <Chip size="sm" color="accent" variant="soft">
                  <Chip.Label>{latest.storeName}</Chip.Label>
                </Chip>
              )}
              {latest.returnStatus && (
                <Chip size="sm" color="warning" variant="soft">
                  <Chip.Label>{latest.returnStatus}</Chip.Label>
                </Chip>
              )}
              <Chip size="sm" color="success" variant="soft">
                <Chip.Label>{latest.parcelStatus || "received"}</Chip.Label>
              </Chip>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-bold">Product</th>
                  <th className="px-3 py-2 text-right font-bold">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latest.items.map((item, index) => (
                  <tr key={`${item.productId ?? "x"}-${index}`}>
                    <td className="px-3 py-2 text-xs text-slate-700">
                      {item.name}
                    </td>
                    <td className="px-3 py-2 text-right text-xs font-semibold text-slate-900 tabular-nums">
                      {item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <SearchField
              name="search"
              value={search}
              onChange={setSearch}
              onSubmit={(value) =>
                navigate({
                  q: value.trim(),
                  range: history.filters.range,
                  page: 1,
                })
              }
              aria-label="Search scan history"
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Invoice, tracking, product…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </div>
          <FilterSelect
            label="Duration"
            className="w-full sm:w-[170px]"
            value={history.filters.range}
            options={RANGE_OPTIONS}
            onChange={(value) =>
              navigate({
                q: history.filters.q,
                range: value as DashboardRangeKey,
                page: 1,
              })
            }
          />
        </div>

        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Scan time</th>
                  <th className="px-4 py-3 font-bold">Store</th>
                  <th className="px-4 py-3 font-bold">Product</th>
                  <th className="px-4 py-3 font-bold">Parcel</th>
                  <th className="px-4 py-3 font-bold">Return</th>
                  <th className="px-4 py-3 font-bold">Actor</th>
                  <th className="px-4 py-3 font-bold">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-500">
                      {formatTime(row.scannedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        {row.storeName || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.items
                        .map(
                          (item) =>
                            `${item.name}${item.size ? ` (${item.size})` : ""} ×${item.quantity}`,
                        )
                        .join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-[11px] text-slate-700">
                        {row.consignmentId || row.trackingCode || "—"}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {row.invoice || "—"}
                        {row.orderId ? (
                          <>
                            {" · "}
                            <Link
                              href={`/orders/${row.orderId}`}
                              className="text-indigo-600 hover:underline"
                            >
                              #{row.orderId}
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {row.returnStatus ? (
                        <Chip size="sm" color="warning" variant="soft">
                          <Chip.Label>{row.returnStatus}</Chip.Label>
                        </Chip>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.scannedBy || "System"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.device || "Manual"}
                    </td>
                  </tr>
                ))}
                {history.rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      No scans in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={history.page}
            totalPages={history.totalPages}
            totalResults={history.totalResults}
            perPage={history.perPage}
            loading={isPending}
            itemLabel="scans"
            onPageChange={(page) =>
              navigate({
                q: history.filters.q,
                range: history.filters.range,
                page,
              })
            }
          />
        </div>
      </div>

      <Modal.Backdrop
        isOpen={Boolean(partialPrompt)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPartialPrompt(null);
            refocus();
          }
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[520px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Partial delivery return</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                Select which items and quantities came back to the warehouse.
              </p>
            </Modal.Header>
            <Modal.Body>
              {partialPrompt && (
                <div className="space-y-3">
                  {partialPrompt.candidates.map((candidate) => (
                    <div
                      key={candidate.lineItemId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-800">
                          {candidate.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {candidate.size ? `Size: ${candidate.size} · ` : ""}
                          Out: {candidate.outQty}
                        </p>
                      </div>
                      <TextField
                        className="w-24"
                        aria-label={`Return quantity for ${candidate.name}`}
                        name={`qty-${candidate.lineItemId}`}
                        value={String(
                          partialPrompt.quantities[candidate.lineItemId] ?? 0,
                        )}
                        onChange={(val) => {
                          const num = Math.max(
                            0,
                            Math.min(candidate.outQty, Number(val) || 0),
                          );
                          setPartialPrompt((curr) =>
                            curr
                              ? {
                                  ...curr,
                                  quantities: {
                                    ...curr.quantities,
                                    [candidate.lineItemId]: num,
                                  },
                                }
                              : curr,
                          );
                        }}
                      >
                        <Input type="number" min={0} max={candidate.outQty} />
                      </TextField>
                    </div>
                  ))}
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="tertiary"
                onClick={() => {
                  setPartialPrompt(null);
                  refocus();
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                isPending={scanning}
                onClick={submitPartialReturn}
              >
                Restock selected
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <Modal.Backdrop
        isOpen={cameraOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeCamera();
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[480px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Scan with camera</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              {cameraError ? (
                <p className="text-xs text-rose-600">{cameraError}</p>
              ) : (
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-auto w-full"
                  />
                </div>
              )}
              <p className="mt-2 text-[11px] text-slate-500">
                Point the camera at the parcel barcode — it scans automatically
                and stops.
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onClick={closeCamera}>
                Close
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}

