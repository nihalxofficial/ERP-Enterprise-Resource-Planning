import { NextResponse } from "next/server";

// Vercel Cron (and any external scheduler) can call this to trigger the same
// pull-based reconcile used by the long-running server's internal poller.
export async function GET(request: Request) {
  const secret = (process.env.CRON_SECRET ?? "").trim();
  if (
    !secret ||
    secret.length < 16 ||
    /^0+$/.test(secret) ||
    /^(.)\1+$/.test(secret)
  ) {
    return NextResponse.json(
      { ok: false, error: "CRON_SECRET is not configured securely." },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization") ?? "";
  const provided = authorization.replace(/^Bearer\s+/i, "").trim();
  if (provided !== secret) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const base = (process.env.ERP_SERVER_URL ?? "http://localhost:5000")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  try {
    const response = await fetch(`${base}/api/courier/reconcile`, {
      method: "GET",
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
      signal: AbortSignal.timeout(55_000),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, status: response.status, data },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Reconcile failed.",
      },
      { status: 502 },
    );
  }
}
