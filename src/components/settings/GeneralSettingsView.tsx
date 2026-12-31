"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, TextArea, TextField } from "@heroui/react";
import { Save, Settings2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { updateSettings } from "@/lib/action/settings";
import { getErrorMessage } from "@/lib/core/errors";

const FIELDS = [
  { key: "appName", label: "Site name", placeholder: "Your workspace name" },
  { key: "slogan", label: "Slogan", placeholder: "Operations tagline" },
  { key: "slug", label: "Site slug", placeholder: "your-erp" },
  { key: "logoUrl", label: "Logo URL", placeholder: "https://example.com/logo.png" },
  { key: "phone", label: "Phone", placeholder: "+880..." },
  { key: "email", label: "Email", placeholder: "hello@example.com" },
] as const;

export default function GeneralSettingsView({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string>>({
    appName: initialSettings.appName ?? "",
    slogan: initialSettings.slogan ?? "",
    slug: initialSettings.slug ?? "",
    logoUrl: initialSettings.logoUrl ?? "",
    phone: initialSettings.phone ?? "",
    email: initialSettings.email ?? "",
    address: initialSettings.address ?? "",
    copyright: initialSettings.copyright ?? "",
    description: initialSettings.description ?? "",
  });
  const [saving, setSaving] = useState(false);

  const setField = (key: string, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.appName.trim()) {
      toast.error("Site name is required.");
      return;
    }
    setSaving(true);
    try {
      await updateSettings(form);
      toast.success("General settings saved.");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save general settings."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            General
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Site name, slug, logo URL and contact details are used in the logo,
          browser title, loading screen, metadata and footer.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="soft-card space-y-4 rounded-2xl border border-slate-200/70 bg-white/90 p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <TextField
              key={field.key}
              name={field.key}
              value={form[field.key]}
              onChange={(value) => setField(field.key, value)}
            >
              <Label>{field.label}</Label>
              <Input placeholder={field.placeholder} />
            </TextField>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            name="copyright"
            value={form.copyright}
            onChange={(value) => setField("copyright", value)}
          >
            <Label>Copyright line</Label>
            <Input placeholder="© 2026 Your company" />
          </TextField>

          <TextField
            name="address"
            value={form.address}
            onChange={(value) => setField("address", value)}
          >
            <Label>Address</Label>
            <Input placeholder="Street, city, country" />
          </TextField>
        </div>

        <TextField
          name="description"
          value={form.description}
          onChange={(value) => setField("description", value)}
        >
          <Label>Short description (browser title / meta)</Label>
          <TextArea rows={2} placeholder="Short line used in page metadata" />
        </TextField>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Button type="submit" variant="primary" isPending={saving}>
            <Save />
            Save general settings
          </Button>
        </div>
      </form>
    </div>
  );
}
