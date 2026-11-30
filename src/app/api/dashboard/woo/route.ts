import { NextResponse } from "next/server";
import {
  getWooRangeSnapshot,
  normalizeDashboardRange,
} from "@/lib/dashboard";

export async function GET(request: Request) {
  const range = normalizeDashboardRange(
    new URL(request.url).searchParams.get("range") ?? undefined,
  );

  try {
    return NextResponse.json(await getWooRangeSnapshot(range));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "WooCommerce range data could not be loaded.",
      },
      { status: 502 },
    );
  }
}