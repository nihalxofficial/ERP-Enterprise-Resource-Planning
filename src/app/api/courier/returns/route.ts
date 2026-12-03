import { NextResponse } from "next/server";
import { createSteadfastReturnRequest } from "@/lib/action/courier";
import { getSteadfastReturnRequests } from "@/lib/api/steadfast";
import type { SteadfastReturnRequestInput } from "@/types";

export async function GET(request: Request) {
  const pageRaw = Number(new URL(request.url).searchParams.get("page"));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  try {
    return NextResponse.json(await getSteadfastReturnRequests(page));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Return requests could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let body: SteadfastReturnRequestInput;

  try {
    body = (await request.json()) as SteadfastReturnRequestInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (
    !body.consignmentId?.trim() &&
    !body.invoice?.trim() &&
    !body.trackingCode?.trim()
  ) {
    return NextResponse.json(
      { error: "Consignment ID, invoice, or tracking code is required." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(await createSteadfastReturnRequest(body), {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Return request could not be created.",
      },
      { status: 502 },
    );
  }
}
