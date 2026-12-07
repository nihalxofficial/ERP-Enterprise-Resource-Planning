"use server";

import { backendFetch } from "@/lib/core/server";

export type UploadImageResult =
  | { ok: true; url: string; id: number | null }
  | { ok: false; error: string };

export async function uploadImage(form: FormData): Promise<UploadImageResult> {
  try {
    const file = form.get("image");

    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Image file is required." };
    }

    const outbound = new FormData();
    const buffer = await file.arrayBuffer();
    const safeFile = new File([buffer], file.name || "image.png", {
      type: file.type || "image/png",
    });
    outbound.append("image", safeFile);

    const data = await backendFetch<{ url: string; id: number | null }>(
      "/uploads",
      {
        method: "POST",
        body: outbound,
      },
    );

    if (!data?.url) {
      return { ok: false, error: "Image could not be uploaded." };
    }

    return { ok: true, url: data.url, id: data.id ?? null };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Image could not be uploaded.",
    };
  }
}
