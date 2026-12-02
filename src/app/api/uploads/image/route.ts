import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import { getImageUploadKey } from "@/lib/config/env";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(request: Request) {
  const key = getImageUploadKey();

  if (!key) {
    return NextResponse.json(
      { error: "Image upload is not configured." },
      { status: 503 },
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 422 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WEBP, or GIF image." },
      { status: 422 },
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 413 },
    );
  }

  try {
    const image = Buffer.from(await file.arrayBuffer()).toString("base64");
    const body = new FormData();
    body.set("image", image);
    body.set("name", file.name.replace(/\.[^.]+$/, "").slice(0, 60));

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
      { method: "POST", body },
    );
    const payload = (await response.json()) as {
      data?: { display_url?: string; url?: string };
      error?: { message?: string };
    };

    if (!response.ok || !payload.data) {
      throw new Error(payload.error?.message ?? "Image upload failed.");
    }

    const url = payload.data.display_url ?? payload.data.url ?? "";

    if (!url) {
      throw new Error("The image service did not return a URL.");
    }

    return NextResponse.json({ url });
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