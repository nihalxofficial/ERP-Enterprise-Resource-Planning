"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";

export default function ErrorFallback({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="mt-1 break-words text-xs leading-5 text-slate-600">
              {message}
            </p>
          </div>
        </div>
        {onRetry ? (
          <div className="mt-5">
            <Button variant="primary" size="md" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
