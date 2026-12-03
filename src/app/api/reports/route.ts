import { NextResponse } from "next/server";
import { getReportsData, normalizeReportRange } from "@/lib/reports";

export async function GET(request: Request) {
  const range = normalizeReportRange(
    new URL(request.url).searchParams.get("range") ?? undefined,
  );

  try {
    return NextResponse.json(await getReportsData(range));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Reports could not be loaded.",
      },
      { status: 502 },
    );
  }
}
