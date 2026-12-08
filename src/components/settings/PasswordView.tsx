"use client";

import { useState } from "react";
import { Input, Label, TextField } from "@heroui/react";
import {
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/core/errors";

const PASSWORD_HINT =
  "At least 8 characters with uppercase, lowercase and a special character.";

function passwordProblem(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include an uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include a lowercase letter.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include a special character.";
  }
  return null;
}

export default function PasswordView() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const setField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.currentPassword) {
      setError("Current password is required.");
      return;
    }

    const problem = passwordProblem(form.newPassword);
    if (problem) {
      setError(problem);
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    setSaving(true);
    try {
      const result = await authClient.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Password could not be updated.");
      }

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccess("Password updated. Other sessions have been signed out.");
      toast.success("Password updated.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Password could not be updated.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Password
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Change the password for your own signed-in account.
        </p>
      </div>

      <div className="soft-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <p className="text-[11px] leading-5 text-indigo-800">
            Password is stored as a one-way Better Auth hash. Changing it will
            sign out your other active sessions.
          </p>
        </div>

        <form className="mt-4 space-y-4" onSubmit={submit}>
          <TextField
            isRequired
            className="w-full"
            name="currentPassword"
            type={showCurrent ? "text" : "password"}
            value={form.currentPassword}
            onChange={(value) => setField("currentPassword", value)}
          >
            <Label>Current password</Label>
            <div className="relative w-full">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10"
              />
              <button
                type="button"
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                onClick={() => setShowCurrent((current) => !current)}
              >
                {showCurrent ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </TextField>

          <TextField
            isRequired
            className="w-full"
            name="newPassword"
            type={showNew ? "text" : "password"}
            value={form.newPassword}
            onChange={(value) => setField("newPassword", value)}
          >
            <Label>New password</Label>
            <div className="relative w-full">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10"
              />
              <button
                type="button"
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                onClick={() => setShowNew((current) => !current)}
              >
                {showNew ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[9px] leading-4 text-slate-400">
              {PASSWORD_HINT}
            </p>
          </TextField>

          <TextField
            isRequired
            className="w-full"
            name="confirmPassword"
            type={showConfirm ? "text" : "password"}
            value={form.confirmPassword}
            onChange={(value) => setField("confirmPassword", value)}
          >
            <Label>Confirm new password</Label>
            <div className="relative w-full">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10"
              />
              <button
                type="button"
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                onClick={() => setShowConfirm((current) => !current)}
              >
                {showConfirm ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </TextField>

          {error && (
            <p className="rounded-xl border border-rose-200/80 bg-rose-50/80 p-3 text-[11px] text-rose-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-[11px] text-emerald-700">
              {success}
            </p>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isPending={saving}
              className="rounded-xl px-5"
            >
              Update password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
