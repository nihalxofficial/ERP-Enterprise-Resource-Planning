"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, ScanBarcode, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";
import type { SteadfastTrackingResult } from "@/types";

export default function CourierScanView() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SteadfastTrackingResult | null>(null);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!code.trim()) {
      setError("Scan or enter a Consignment ID.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ mode: "cid", q: code.trim() });
      const response = await fetch(`/api/courier/track?${params.toString()}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as SteadfastTrackingResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Parcel could not be found.");
      }

      setResult(payload);
    } catch (requestError) {
      setResult(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Parcel could not be found.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/courier")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Return barcode scan
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Scan returned or cancelled parcel barcodes to verify SteadFast status before warehouse receiving.
        </p>
      </div>

      <DbNotice message="Database required to save 'Received' scan logs, receiver name, scan timestamp, bulk scan history, and return charge entries." />

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField name="barcode" value={code} onChange={setCode}>
              <Label>Consignment ID / Barcode</Label>
              <Input placeholder="Scan barcode or enter Consignment ID" />
            </TextField>
          </div>
          <Button variant="primary" isPending={loading} onClick={lookup}>
            <Search className="h-3.5 w-3.5" />
            Verify parcel
          </Button>
        </div>
      </div>

      {error && (
        <Card className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      {result && (
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <ScanBarcode className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-xs font-bold text-slate-900">
                  Consignment: {result.query}
                </p>
                <p className="text-[11px] text-slate-500">
                  Live SteadFast verification
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip size="sm" color="accent" variant="soft">
                <Chip.Label>{result.deliveryStatus}</Chip.Label>
              </Chip>
              {result.returnStatus && (
                <Chip size="sm" color="warning" variant="soft">
                  <Chip.Label>{result.returnStatus}</Chip.Label>
                </Chip>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
