"use client";

import {
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

export default function PageErrorState({
  title,
  message,
  backHref,
  backLabel = "Go back",
  notFound = false,
  showRetry = true,
}: {
  title: string;
  message: string;
  backHref?: string;
  backLabel?: string;
  notFound?: boolean;
  showRetry?: boolean;
}) {
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center">
      <div className="soft-card w-full rounded-2xl border border-slate-200/70 bg-white/90 p-6 text-center sm:p-8">
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${
            notFound
              ? "border border-slate-200 bg-slate-50 text-slate-500"
              : "border border-rose-200 bg-rose-50 text-rose-600"
          }`}
        >
          {notFound ? (
            <SearchX className="h-5 w-5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <h1 className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
          {message}
        </p>
        {(backHref || (showRetry && !notFound)) && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {backHref && (
              <Button variant="secondary" href={backHref}>
                <ArrowLeft className="h-3.5 w-3.5" />
                {backLabel}
              </Button>
            )}
            {showRetry && !notFound && (
              <Button variant="primary" onClick={() => router.refresh()}>
                <RefreshCw className="h-3.5 w-3.5" />
                Try again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
