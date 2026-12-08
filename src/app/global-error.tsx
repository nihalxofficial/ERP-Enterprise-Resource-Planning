"use client";

import ErrorFallback from "@/components/ui/ErrorFallback";
import { getErrorMessage } from "@/lib/core/errors";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50">
        <ErrorFallback
          title="Application error"
          message={getErrorMessage(error)}
          onRetry={() => retry()}
        />
      </body>
    </html>
  );
}
