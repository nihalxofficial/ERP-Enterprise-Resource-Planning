import { NextResponse } from "next/server";

const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export async function POST(request: Request) {
  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  try {
    const response = await fetch(`${baseUrl}/api/uploads`, {
      method: "POST",
      body: form,
    });
    const payload = (await response.json()) as {
      success?: boolean;
      data?: { url?: string };
      error?: string;
    };

    if (!response.ok) {
      return NextResponse.json(
        { error: payload.error ?? "Image could not be uploaded." },
        { status: response.status },
      );
    }

    return NextResponse.json(payload.data ?? payload);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Image could not be uploaded.",
      },
      { status: 502 },
    );
  }
}