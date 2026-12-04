"use server";

import { backendFetch } from "@/lib/core/server";

export async function uploadImage(
  form: FormData,
): Promise<{ url: string; id: number | null }> {
  const file = form.get("image");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Image file is required.");
  }

  return backendFetch<{ url: string; id: number | null }>("/uploads", {
    method: "POST",
    body: form,
  });
}
