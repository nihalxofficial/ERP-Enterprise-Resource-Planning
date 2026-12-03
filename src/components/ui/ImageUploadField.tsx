"use client";

import { useState } from "react";
import { Input, Label, TextField } from "@heroui/react";
import { Upload } from "lucide-react";

interface ImageUploadFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ImageUploadField({
  value,
  onChange,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const uploadFile = async (file: File | undefined) => {
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch("/api/uploads/image", {
        method: "POST",
        body,
      });
      const payload = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Image could not be uploaded.");
      }

      onChange(payload.url);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Image could not be uploaded.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <TextField
        name="imageUrl"
        value={value}
        onChange={(next) => onChange(next)}
      >
        <Label>Image URL</Label>
        <Input placeholder="https://example.com/product.jpg" />
      </TextField>

      <div className="flex flex-wrap items-center gap-2">
        <label className="soft-card inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50">
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading..." : "Upload image"}
          <input
            type="file"
            aria-label="Upload product image"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            disabled={uploading}
            onChange={(event) => uploadFile(event.target.files?.[0])}
          />
        </label>
        <span className="text-[10px] text-slate-400">
          JPG, PNG, WEBP, GIF · max 5 MB
        </span>
      </div>

      {value && (
        <div
          className="h-24 w-24 rounded-lg border border-slate-200 bg-slate-100 bg-cover bg-center"
          style={{ backgroundImage: `url("${value}")` }}
          role="img"
          aria-label="Product image preview"
        />
      )}

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}