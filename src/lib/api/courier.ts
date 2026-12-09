import { backendFetch } from "@/lib/core/server";
import type {
  SteadfastPoliceStationOption,
  SteadfastReturnRequestDetail,
  SteadfastReturnRequestItem,
  SteadfastTrackingResult,
} from "@/types";

export async function getSteadfastTrackingStatus(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<SteadfastTrackingResult> {
  const params = new URLSearchParams({ mode, q: query });
  return backendFetch<SteadfastTrackingResult>(
    `/courier/track?${params.toString()}`,
  );
}

export async function getSteadfastReturnRequests(
  page = 1,
): Promise<SteadfastReturnRequestItem[]> {
  return backendFetch<SteadfastReturnRequestItem[]>(
    `/courier/returns?page=${page}`,
  );
}

export async function getSteadfastReturnRequestDetail(
  id: number | string,
): Promise<SteadfastReturnRequestDetail> {
  return backendFetch<SteadfastReturnRequestDetail>(
    `/courier/returns/${encodeURIComponent(String(id))}`,
  );
}

export async function getSteadfastPoliceStations(): Promise<
  SteadfastPoliceStationOption[]
> {
  return backendFetch<SteadfastPoliceStationOption[]>(
    "/courier/police-stations",
  );
}
