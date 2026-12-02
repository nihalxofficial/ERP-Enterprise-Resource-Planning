import { NextResponse } from "next/server";
import {
  getCourierBookingsData,
  normalizeCourierFilter,
} from "@/lib/courier";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filter = normalizeCourierFilter(params.get("state") ?? undefined);
  const pageRaw = Number(params.get("page"));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  try {
    return NextResponse.json(await getCourierBookingsData(filter, page));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Courier bookings could not be loaded.",
      },
      { status: 502 },
    );
  }
}
