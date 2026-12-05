"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, Input, Label, TextField } from "@heroui/react";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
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
    <div className="shell-gradient flex min-h-screen items-center justify-center p-6">
      <Card className="soft-lg w-full max-w-md rounded-3xl border border-slate-200/70 bg-white/90 p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <UserRound className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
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
              className="inline-flex h-9 items-center justify-center rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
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
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <TextField
              isRequired
              name="name"
              value={form.name}
              onChange={(value) =>
                setForm((current) => ({ ...current, name: value }))
              }
            >
              <Label>Name</Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" placeholder="Your name" />
              </div>
            </TextField>

            <TextField
              isRequired
              name="email"
              type="email"
              value={form.email}
              onChange={(value) =>
                setForm((current) => ({ ...current, email: value }))
              }
            >
              <Label>Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" placeholder="you@example.com" />
              </div>
            </TextField>

            <TextField
              isRequired
              name="password"
              type="password"
              value={form.password}
              onChange={(value) =>
                setForm((current) => ({ ...current, password: value }))
              }
            >
              <Label>Password</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" />
              </div>
            </TextField>

            {error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isPending={loading}
            >
              Create account
            </Button>
          </form>
        )}

        {!registered && (
          <p className="mt-4 text-center text-[11px] text-slate-500">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>
          </p>
        )}
      </Card>
    </div>
  );
}
