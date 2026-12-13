"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import Button from "@/components/ui/Button";
import SoftPage from "@/components/ui/SoftPage";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const tokenError = params.get("error");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const invalid = !token || tokenError === "INVALID_TOKEN";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (result.error) {
        throw new Error(result.error.message ?? "Password could not be reset.");
      }
      setDone(true);
      window.setTimeout(() => router.push("/auth/login"), 1600);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Password could not be reset.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SoftPage>
      <div className="flex flex-1 items-center justify-center px-4 py-4">
        <div className="w-full max-w-lg">
          <Link
            href="/auth/login"
            className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[10px] font-semibold text-slate-600 shadow-[0_10px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur transition hover:bg-white hover:text-indigo-600"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to sign in
          </Link>

          <div className="soft-panel-lg relative w-full overflow-hidden rounded-[2rem] p-5 sm:p-6">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_16px_30px_-18px_rgba(79,70,229,0.85)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
                Choose a new password
              </h1>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Use at least 8 characters. The reset link works once.
              </p>
            </div>

            {invalid ? (
              <div className="soft-panel-inset mt-4 space-y-3 rounded-2xl p-4">
                <p className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-[11px] leading-relaxed text-rose-700">
                  This reset link is invalid or has expired. Request a new link
                  to continue.
                </p>
                <Button
                  variant="primary"
                  className="w-full rounded-xl py-2.5"
                  href="/auth/forgot-password"
                >
                  Request a new link
                </Button>
              </div>
            ) : done ? (
              <div className="soft-panel-inset mt-4 space-y-3 rounded-2xl p-4">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-[11px] leading-relaxed text-emerald-800">
                  Password updated. Redirecting you to sign in…
                </p>
                <Button
                  variant="primary"
                  className="w-full rounded-xl py-2.5"
                  href="/auth/login"
                >
                  Sign in now
                </Button>
              </div>
            ) : (
              <form
                className="soft-panel-inset mt-4 space-y-3 rounded-2xl p-3.5 sm:p-4"
                onSubmit={submit}
              >
                <TextField
                  isRequired
                  className="w-full"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={setPassword}
                >
                  <Label>New password</Label>
                  <div className="relative w-full">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10" />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                      onClick={() => setShowPassword((current) => !current)}
                    >
                      {showPassword ? (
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
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirm}
                  onChange={setConfirm}
                >
                  <Label>Confirm new password</Label>
                  <Input className="h-10 w-full rounded-xl border border-slate-200/80 bg-white" />
                </TextField>

                {error && (
                  <p className="rounded-xl border border-rose-200/80 bg-rose-50/80 p-3 text-[11px] text-rose-700">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full rounded-xl py-2.5 shadow-[0_16px_34px_-18px_rgba(79,70,229,0.85)]"
                  isPending={loading}
                >
                  Update password
                </Button>
              </form>
            )}

            <p className="mt-3 text-center text-[10px] text-slate-500">
              Need a new link?{" "}
              <Link
                href="/auth/forgot-password"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Start over
              </Link>
            </p>
          </div>
        </div>
      </div>
    </SoftPage>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
