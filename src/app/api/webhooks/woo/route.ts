import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  const rawBody = await request.text();
  const signature = request.headers.get("x-wc-webhook-signature") ?? "";
  const topic = request.headers.get("x-wc-webhook-topic") ?? "order.updated";

  const response = await fetch(`${baseUrl}/api/webhooks/woo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-wc-webhook-signature": signature,
      "x-wc-webhook-topic": topic,
    },
    body: rawBody,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    data?: unknown;
    message?: string;
  };

  if (!response.ok) {
    return NextResponse.json(
      { error: payload.message ?? "Webhook failed." },
      { status: response.status },
    );
  }

  revalidatePath("/orders");
  revalidatePath("/dashboard");

  return NextResponse.json(payload.data ?? { received: true });
}
