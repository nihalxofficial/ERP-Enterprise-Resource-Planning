"use client";

import ErrorFallback from "@/components/ui/ErrorFallback";
import { getErrorMessage } from "@/lib/core/errors";

export default function DashboardGroupError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      message={getErrorMessage(error)}
      onRetry={() => retry()}
    />
  );
}
