"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Input, Label, TextField } from "@heroui/react";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({
              email: form.email,
              password: form.password,
            })
          : await authClient.signUp.email({
              name: form.name,
              email: form.email,
              password: form.password,
            });

      if (result.error) {
        throw new Error(result.error.message ?? "Authentication failed.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Authentication failed.",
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
            <LockKeyhole className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Commerce ERP
          </h1>
          <p className="mt-1 text-[11px] text-slate-500">
            {mode === "signin"
              ? "Sign in to your workspace."
              : "Create the first admin account."}
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "signup" && (
            <TextField
              isRequired
              name="name"
              value={form.name}
              onChange={(value) => setForm((c) => ({ ...c, name: value }))}
            >
              <Label>Name</Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" />
              </div>
            </TextField>
          )}

          <TextField
            isRequired
            name="email"
            type="email"
            value={form.email}
            onChange={(value) => setForm((c) => ({ ...c, email: value }))}
          >
            <Label>Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" placeholder="admin@example.com" />
            </div>
          </TextField>

          <TextField
            isRequired
            name="password"
            type="password"
            value={form.password}
            onChange={(value) => setForm((c) => ({ ...c, password: value }))}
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
            {mode === "signin" ? "Sign in" : "Create admin account"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() =>
            setMode((current) => (current === "signin" ? "signup" : "signin"))
          }
          className="mt-4 w-full cursor-pointer text-center text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
        >
          {mode === "signin"
            ? "Need the first admin account? Sign up"
            : "Already have an account? Sign in"}
        </button>
      </Card>
    </div>
  );
}