import { NextResponse } from "next/server";
import { getSteadfastTrackingStatus } from "@/lib/api/steadfast";

const MODES = new Set(["cid", "invoice", "tracking"]);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const mode = params.get("mode") ?? "cid";
  const q = (params.get("q") ?? "").trim();

  if (!MODES.has(mode)) {
    return NextResponse.json({ error: "Invalid tracking mode." }, { status: 422 });
  }

  if (!q) {
    return NextResponse.json(
      { error: "Tracking query is required." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(
      await getSteadfastTrackingStatus(
        mode as "cid" | "invoice" | "tracking",
        q,
      ),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Parcel status could not be loaded.",
      },
      { status: 502 },
    );
  }
}
