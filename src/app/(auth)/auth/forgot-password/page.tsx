"use client";

import { useState } from "react";
import Link from "next/link";
import { Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, KeyRound, Mail, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import SoftPage from "@/components/ui/SoftPage";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (result.error) {
        throw new Error(result.error.message ?? "Reset email could not be sent.");
      }
      setSent(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Reset email could not be sent.",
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
                <KeyRound className="h-5 w-5" />
              </div>
              <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
                Forgot password?
              </h1>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Enter your email and we will send a secure reset link.
              </p>
            </div>

            {sent ? (
              <div className="soft-panel-inset mt-4 space-y-3 rounded-2xl p-4">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-[11px] leading-relaxed text-emerald-800">
                  If this email exists in our system, a password reset link is
                  on its way. Check the inbox and spam folder. The link expires
                  in 60 minutes.
                </p>
                <Button
                  variant="primary"
                  className="w-full rounded-xl py-2.5"
                  href="/auth/login"
                >
                  Back to sign in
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
                  name="email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                >
                  <Label>Email</Label>
                  <div className="relative w-full">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                      placeholder="you@example.com"
                    />
                  </div>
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
                  <Send className="h-3.5 w-3.5" />
                  Send reset link
                </Button>
              </form>
            )}

            <p className="mt-3 text-center text-[10px] text-slate-500">
              Remembered it?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </SoftPage>
  );
}
