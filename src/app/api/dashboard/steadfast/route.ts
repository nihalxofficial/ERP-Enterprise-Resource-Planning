import { NextResponse } from "next/server";
import {
  getSteadfastRangeSnapshot,
  normalizeDashboardRange,
} from "@/lib/dashboard";

export async function GET(request: Request) {
  const range = normalizeDashboardRange(
    new URL(request.url).searchParams.get("range") ?? undefined,
  );

  try {
    return NextResponse.json(await getSteadfastRangeSnapshot(range));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "SteadFast range data could not be loaded.",
      },
      { status: 502 },
    );
  }
}