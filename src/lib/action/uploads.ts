"use server";

import { backendFetch } from "@/lib/core/server";

export async function uploadImage(
  form: FormData,
): Promise<{ url: string; id: number | null }> {
  const file = form.get("image");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Image file is required.");
  }

  const outbound = new FormData();
  const buffer = await file.arrayBuffer();
  const safeFile = new File([buffer], file.name || "image.png", {
    type: file.type || "image/png",
  });
  outbound.append("image", safeFile);

  return backendFetch<{ url: string; id: number | null }>("/uploads", {
    method: "POST",
    body: outbound,
  });
}
