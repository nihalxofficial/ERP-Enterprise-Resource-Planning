"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/core/errors";

export default function SignOutButton({
  variant = "text",
  size = "md",
}: {
  variant?: "text" | "icon" | "solid";
  size?: "sm" | "md" | "lg";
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
      <Button
        isIconOnly
        variant="dangerSoft"
        aria-label="Sign out"
        title="Sign out"
        disabled={loading}
        onClick={signOut}
      >
        <LogOut />
      </Button>
    );
  }

  if (variant === "solid") {
    return (
      <Button
        variant="danger"
        size="lg"
        className="w-full"
        disabled={loading}
        onClick={signOut}
      >
        <LogOut />
        {loading ? "Signing out…" : "Sign out"}
      </Button>
    );
  }

  return (
    <Button
      variant="dangerSoft"
      size={size}
      disabled={loading}
      onClick={signOut}
    >
      <LogOut />
      {loading ? "Signing out…" : "Sign out"}
    </Button>
  );
}
