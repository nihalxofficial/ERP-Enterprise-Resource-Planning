"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/core/errors";

export default function SignOutButton({
  variant = "text",
}: {
  variant?: "text" | "icon" | "solid";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);
    try {
      await authClient.signOut();
      toast.success("Signed out.");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Sign out failed."));
    } finally {
      setLoading(false);
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label="Sign out"
        title="Sign out"
        disabled={loading}
        onClick={signOut}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 shadow-sm transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    );
  }

  if (variant === "solid") {
    return (
      <button
        type="button"
        disabled={loading}
        onClick={signOut}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 text-xs font-bold text-white shadow-[0_16px_34px_-18px_rgba(225,29,72,0.7)] transition hover:from-rose-600 hover:to-red-700 disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" />
        {loading ? "Signing out…" : "Sign out"}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={signOut}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-[11px] font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}

