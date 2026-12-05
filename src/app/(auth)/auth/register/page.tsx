"use client";

import { useState } from "react";
import Link from "next/link";
import { Input, Label, TextField } from "@heroui/react";
import { LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
import SoftPage from "@/components/ui/SoftPage";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await authClient.signUp.email({
        name: form.name,
        email: form.email,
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
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="soft-panel-lg relative w-full max-w-lg overflow-hidden rounded-[2rem] p-7 sm:p-9">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400 via-sky-400 to-indigo-500" />
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-emerald-400 to-sky-500 text-white shadow-[0_18px_36px_-18px_rgba(14,165,233,0.75)]">
              <UserRound className="h-5 w-5" />
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-600">
              <Sparkles className="h-3 w-3" />
              New account
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
              Create account
            </h1>
            <p className="mt-1 text-[11px] text-slate-500">
              New accounts start with the User role.
            </p>
          </div>

        {registered ? (
          <div className="mt-6 space-y-4 text-center">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[11px] leading-relaxed text-emerald-700">
              Account created. An admin must change your role to Employee
              before you can open the dashboard.
            </p>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-[0_16px_34px_-18px_rgba(79,70,229,0.8)] hover:from-indigo-700 hover:to-violet-700"
            >
              Go to home
            </Link>
            <p className="text-[11px] text-slate-500">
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
            className="soft-panel-inset mt-6 space-y-4 rounded-2xl p-4 sm:p-5"
            onSubmit={submit}
          >
            <TextField
              isRequired
              className="w-full"
              name="name"
              value={form.name}
              onChange={(value) =>
                setForm((current) => ({ ...current, name: value }))
              }
            >
              <Label>Name</Label>
              <div className="relative w-full">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  className="w-full rounded-xl border border-slate-200/80 bg-white pl-9 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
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
              type="password"
              value={form.password}
              onChange={(value) =>
                setForm((current) => ({ ...current, password: value }))
              }
            >
              <Label>Password</Label>
              <div className="relative w-full">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  className="w-full rounded-xl border border-slate-200/80 bg-white pl-9 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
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
              className="w-full rounded-xl py-3 shadow-[0_16px_34px_-18px_rgba(79,70,229,0.85)]"
              isPending={loading}
            >
              Create account
            </Button>
          </form>
        )}

        {!registered && (
          <p className="mt-5 text-center text-[11px] text-slate-500">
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
    </SoftPage>
  );
}
