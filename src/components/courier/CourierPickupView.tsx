"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Input, Label, TextArea, TextField } from "@heroui/react";
import { ArrowLeft, Truck } from "lucide-react";
import Button from "@/components/ui/Button";

export default function CourierPickupView() {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async () => {
    if (!address.trim()) {
      setError("Pickup address is required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/courier/pickups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: address.trim(), note: note.trim() }),
      });
      const payload = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Pickup request failed.");
      }

      setAddress("");
      setNote("");
      setSuccess(payload.message ?? "Pickup request submitted to SteadFast.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Pickup request failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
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
          Pickup request
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Ask a SteadFast rider to collect booked parcels from your warehouse or shop address.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Truck className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">
            Rider pickup details
          </h2>
        </div>

        <div className="space-y-4">
          <TextField
            isRequired
            name="address"
            value={address}
            onChange={setAddress}
          >
            <Label>Pickup address</Label>
            <TextArea
              rows={3}
              placeholder="Enter warehouse or store pickup address"
            />
          </TextField>

          <TextField name="note" value={note} onChange={setNote}>
            <Label>Note (optional)</Label>
            <Input placeholder="e.g. 12 parcels ready at reception" />
          </TextField>

          {error && (
            <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
              {error}
            </Card>
          )}

          {success && (
            <Card className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-700 shadow-none">
              {success}
            </Card>
          )}

          <div className="flex justify-end">
            <Button variant="primary" isPending={saving} onClick={submit}>
              Request pickup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
