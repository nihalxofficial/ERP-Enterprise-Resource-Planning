"use client";

import { useState } from "react";
import {
  Card,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { ArrowLeft, Truck } from "lucide-react";
import Button from "@/components/ui/Button";
import { createSteadfastPickupRequest } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import type { SteadfastPoliceStationOption } from "@/types";

function stationLabel(station: SteadfastPoliceStationOption): string {
  return station.district
    ? `${station.name} — ${station.district}`
    : station.name;
}

function stationSearchText(station: SteadfastPoliceStationOption): string {
  return [station.name, station.district, station.searchTags]
    .filter(Boolean)
    .join(" ");
}

function pickupTime(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

export default function CourierPickupView({
  policeStations,
  stationsError = "",
}: {
  policeStations: SteadfastPoliceStationOption[];
  stationsError?: string;
}) {
  const [address, setAddress] = useState("");
  const [policeStationId, setPoliceStationId] = useState("");
  const [stationSearch, setStationSearch] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [estimQty, setEstimQty] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const stationQuery = stationSearch.trim().toLowerCase();
  const filteredStations = stationQuery
    ? policeStations.filter((station) =>
        stationSearchText(station).toLowerCase().includes(stationQuery),
      )
    : policeStations;

  const submit = async () => {
    const trimmedAddress = address.trim();
    const trimmedContact = contactNumber.trim();
    const trimmedQty = estimQty.trim();

    if (!trimmedAddress) {
      setError("Pickup address is required.");
      return;
    }

    if (!policeStationId) {
      setError("Select the police station for the pickup address.");
      return;
    }

    if (!/^01\d{9}$/.test(trimmedContact)) {
      setError("Enter a valid 11-digit contact number (e.g. 01722743076).");
      return;
    }

    if (trimmedQty && !/^\d+$/.test(trimmedQty)) {
      setError("Estimated quantity must be a whole number.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = await createSteadfastPickupRequest({
        address: trimmedAddress,
        policeStationId: Number(policeStationId),
        contactNumber: trimmedContact,
        ...(trimmedQty ? { estimQty: Number(trimmedQty) } : {}),
        note: note.trim(),
      });

      setAddress("");
      setPoliceStationId("");
      setStationSearch("");
      setContactNumber("");
      setEstimQty("");
      setNote("");
      setSuccess(
        [
          payload.message,
          payload.pickupId ? `Pickup ID: ${payload.pickupId}` : "",
          payload.createdAt ? `Requested: ${pickupTime(payload.createdAt)}` : "",
          `Status: ${
            payload.status
              ? payload.status[0].toUpperCase() + payload.status.slice(1)
              : "Pending"
          }`,
        ]
          .filter(Boolean)
          .join(" · "),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Pickup request failed."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Button variant="ghost" size="sm" href="/courier">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Pickup request
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Ask a SteadFast rider to collect booked parcels from your warehouse or
          shop address.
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

          <TextField
            name="stationSearch"
            value={stationSearch}
            onChange={setStationSearch}
          >
            <Label>Find police station</Label>
            <Input placeholder="Type thana, district or Bangla name..." />
          </TextField>

          <Select
            fullWidth
            isRequired
            isDisabled={policeStations.length === 0}
            aria-label="Police station"
            placeholder="Select police station"
            value={policeStationId}
            onChange={(value) => setPoliceStationId(String(value ?? ""))}
          >
            <Label>Police station</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {filteredStations.map((station) => (
                  <ListBox.Item
                    key={station.id}
                    id={String(station.id)}
                    textValue={stationLabel(station)}
                  >
                    {stationLabel(station)}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          {stationQuery && filteredStations.length === 0 && (
            <p className="text-[11px] text-slate-500">
              No police station matches your search.
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              isRequired
              name="contactNumber"
              value={contactNumber}
              onChange={setContactNumber}
            >
              <Label>Contact number</Label>
              <Input inputMode="tel" placeholder="01XXXXXXXXX" maxLength={11} />
            </TextField>

            <TextField name="estimQty" value={estimQty} onChange={setEstimQty}>
              <Label>Estimated parcels (optional)</Label>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="e.g. 12"
              />
            </TextField>
          </div>

          <TextField name="note" value={note} onChange={setNote}>
            <Label>Note (optional)</Label>
            <Input placeholder="e.g. 12 parcels ready at reception" />
          </TextField>

          {stationsError && (
            <Card className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-700 shadow-none">
              {stationsError}
            </Card>
          )}

          {!stationsError && policeStations.length === 0 && (
            <Card className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-700 shadow-none">
              No SteadFast police stations are available for the active store.
            </Card>
          )}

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
            <Button
              variant="courier"
              isPending={saving}
              disabled={policeStations.length === 0}
              onClick={submit}
            >
              <Truck />
              Request pickup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
