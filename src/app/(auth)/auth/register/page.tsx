"use client";

import { useState } from "react";
import Link from "next/link";
import { Input, Label, TextField } from "@heroui/react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import Button from "@/components/ui/Button";
import SoftPage from "@/components/ui/SoftPage";
import { authClient } from "@/lib/auth-client";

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

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);

  const setField = (
    key: keyof typeof form,
    value: string,
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }

    const passwordError = passwordProblem(form.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Registration failed.");
      }

      setRegistered(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Registration failed.",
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

          <div className="soft-panel-lg relative w-full overflow-hidden rounded-[2rem] p-4 sm:p-5">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400 via-sky-400 to-indigo-500" />

          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-gradient-to-br from-emerald-400 to-sky-500 text-white shadow-[0_16px_30px_-18px_rgba(14,165,233,0.8)]">
              <UserRound className="h-5 w-5" />
            </div>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/80 px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-emerald-600">
              <Sparkles className="h-2.5 w-2.5" />
              New account
            </span>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
              Create account
            </h1>
            <p className="mt-0.5 text-[10px] text-slate-500">
              New accounts start with the User role.
            </p>
          </div>

          {registered ? (
            <div className="mt-5 space-y-3 text-center">
              <p className="rounded-xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-[11px] leading-relaxed text-emerald-700">
                Account created. An admin must change your role to Employee
                before you can open the dashboard.
              </p>
              <Link
                href="/"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-[0_16px_34px_-18px_rgba(79,70,229,0.8)] hover:from-indigo-700 hover:to-violet-700"
              >
                Go to home
              </Link>
              <p className="text-[10px] text-slate-500">
                Already approved?{" "}
                <Link
                  href="/auth/login"
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Sign in
                </Link>
              </p>
            </div>
          ) : (
            <form
              className="soft-panel-inset mt-3.5 space-y-2.5 rounded-2xl p-3.5"
              onSubmit={submit}
            >
              <TextField
                isRequired
                className="w-full"
                name="name"
                value={form.name}
                onChange={(value) => setField("name", value)}
              >
                <Label>Name</Label>
                <div className="relative w-full">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                    placeholder="Your name"
                  />
                </div>
              </TextField>

              <TextField
                isRequired
                className="w-full"
                name="email"
                type="email"
                value={form.email}
                onChange={(value) => setField("email", value)}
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
                onChange={(value) => setField("password", value)}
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
                <p className="mt-1 text-[9px] leading-4 text-slate-400">
                  {PASSWORD_HINT}
                </p>
              </TextField>

              <TextField
                isRequired
                className="w-full"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(value) => setField("confirmPassword", value)}
              >
                <Label>Confirm password</Label>
                <div className="relative w-full">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pl-9 pr-10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  />
                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </TextField>

              {error && (
                <p className="rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-2 text-[10px] leading-4 text-rose-700">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full rounded-xl py-2.5 shadow-[0_16px_34px_-18px_rgba(79,70,229,0.85)]"
                isPending={loading}
              >
                Create account
              </Button>
            </form>
          )}

          {!registered && (
            <p className="mt-3 text-center text-[10px] text-slate-500">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          )}
          </div>
        </div>
      </div>
    </SoftPage>
  );
}
