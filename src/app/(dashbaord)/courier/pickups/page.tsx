import { Suspense } from "react";
import { connection } from "next/server";
import DashboardLoading from "@/components/ui/DashboardLoading";
import CourierPickupView from "@/components/courier/CourierPickupView";
import { getSteadfastPoliceStations } from "@/lib/api/courier";
import { getErrorMessage } from "@/lib/core/errors";
import { requirePermission } from "@/lib/core/session";
import type { SteadfastPoliceStationOption } from "@/types";

async function PickupContent() {
  await connection();
  await requirePermission("courier.pickup");

  let policeStations: SteadfastPoliceStationOption[] = [];
  let stationsError = "";

  try {
    policeStations = await getSteadfastPoliceStations();
  } catch (error) {
    stationsError = getErrorMessage(
      error,
      "Could not load SteadFast police stations.",
    );
  }

  return (
    <CourierPickupView
      policeStations={policeStations}
      stationsError={stationsError}
    />
  );
}

export default function CourierPickupsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <PickupContent />
    </Suspense>
  );
}

