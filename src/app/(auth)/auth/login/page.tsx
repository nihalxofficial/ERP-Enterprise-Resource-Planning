"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Label, TextField } from "@heroui/react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import Button from "@/components/ui/Button";
import SoftPage from "@/components/ui/SoftPage";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await authClient.signIn.email({
        email: form.email,
        password: form.password,
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Sign in failed.");
      }

      const role = (result.data?.user as { role?: string } | undefined)?.role;
      router.push(role === "user" ? "/unauthorized" : "/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Sign in failed.",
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
            href="/"
            className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[10px] font-semibold text-slate-600 shadow-[0_10px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur transition hover:bg-white hover:text-indigo-600"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to home
          </Link>

          <div className="soft-panel-lg relative w-full overflow-hidden rounded-[2rem] p-5 sm:p-6">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_16px_30px_-18px_rgba(79,70,229,0.85)]">
                <LockKeyhole className="h-5 w-5" />
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                <Sparkles className="h-2.5 w-2.5" />
                Secure workspace
              </span>
              <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
                Welcome back
              </h1>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Sign in to your workspace.
              </p>
            </div>

          <form
            className="soft-panel-inset mt-4 space-y-3 rounded-2xl p-3.5 sm:p-4"
            onSubmit={submit}
          >
            <TextField
              isRequired
              className="w-full"
              name="email"
              type="email"
              value={form.email}
              onChange={(value) =>
                setForm((current) => ({ ...current, email: value }))
              }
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

              <TextField
                isRequired
                className="w-full"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(value) =>
                  setForm((current) => ({ ...current, password: value }))
                }
              >
                <Label>Password</Label>
                <div className="relative w-full">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  />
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

              <div className="flex justify-end">
                <Link
                  href="/auth/forgot-password"
                  className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Forgot password?
                </Link>
              </div>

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
              Sign in
            </Button>
          </form>

        <p className="mt-3 text-center text-[10px] text-slate-500">
          New here?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Create an account
          </Link>
        </p>
          </div>
        </div>
      </div>
    </SoftPage>
  );
}
