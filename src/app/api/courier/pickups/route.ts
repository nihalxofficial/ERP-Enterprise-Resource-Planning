import { NextResponse } from "next/server";
import { createSteadfastPickupRequest } from "@/lib/action/courier";
import type { SteadfastPickupRequestInput } from "@/types";

export async function POST(request: Request) {
  let body: SteadfastPickupRequestInput;

  try {
    body = (await request.json()) as SteadfastPickupRequestInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.address?.trim()) {
    return NextResponse.json(
      { error: "Pickup address is required." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(await createSteadfastPickupRequest(body), {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Pickup request could not be created.",
      },
      { status: 502 },
    );
  }
}
