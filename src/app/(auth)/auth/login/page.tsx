"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Label, TextField } from "@heroui/react";
import { Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";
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
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="soft-panel-lg relative w-full max-w-lg overflow-hidden rounded-[2rem] p-7 sm:p-9">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_18px_36px_-18px_rgba(79,70,229,0.85)]">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-600">
              <Sparkles className="h-3 w-3" />
              Secure workspace
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1 text-[11px] text-slate-500">
              Sign in to your Commerce ERP workspace.
            </p>
          </div>

          <form
            className="soft-panel-inset mt-6 space-y-4 rounded-2xl p-4 sm:p-5"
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
                  className="w-full rounded-xl border border-slate-200/80 bg-white pl-9 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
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
                    className="w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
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

            {error && (
              <p className="rounded-xl border border-rose-200/80 bg-rose-50/80 p-3 text-[11px] text-rose-700">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full rounded-xl py-3 shadow-[0_16px_34px_-18px_rgba(79,70,229,0.85)]"
              isPending={loading}
            >
              Sign in
            </Button>
          </form>

        <p className="mt-5 text-center text-[11px] text-slate-500">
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
    </SoftPage>
  );
}
