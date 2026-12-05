"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({
  variant = "text",
}: {
  variant?: "text" | "icon";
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
      toast.error(error instanceof Error ? error.message : "Sign out failed.");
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
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/70 bg-white/70 text-slate-500 shadow-[0_10px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur transition hover:bg-white hover:text-rose-600 disabled:opacity-50"
      >
        <LogOut className="h-3.5 w-3.5" />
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
