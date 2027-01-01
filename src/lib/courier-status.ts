export type CourierStateKey =
  | "in_review"
  | "delivery_processing"
  | "cod_processing"
  | "return_requests"
  | "delivered"
  | "cancelled"
  | "hold"
  | "exceptional"
  | "manual_link"
  | "unmatched";

const STATE_LABELS: Record<string, string> = {
  in_review: "In Review",
  delivery_processing: "Delivery Processing",
  cod_processing: "COD Processing",
  return_requests: "Return Requests",
  delivered: "Delivered",
  partial_delivered: "Partial Delivery",
  cancelled: "Cancelled",
  hold: "On Hold",
  exceptional: "Exceptional",
  pending: "Delivery Processing",
  manual_link: "Manual Link",
  unmatched: "Unmatched",
  delivered_approval_pending: "Delivered (Pending)",
  partial_delivered_approval_pending: "Partial (Pending)",
  cancelled_approval_pending: "Cancelled (Pending)",
  cancelled_return_proccessing: "Return Processing",
  cancelled_return_processing: "Return Processing",
  cancelled_return_received: "Return Received",
  partial_delivered_return_received: "Partial Return Received",
};

export function formatCourierStatusLabel(status?: string | null): string {
  const raw = (status ?? "").trim();
  if (!raw) return "In Review";
  const key = raw.toLowerCase();
  return STATE_LABELS[key] ?? raw.replace(/_/g, " ");
}

export function courierStatusBadgeClass(status?: string | null): string {
  const key = (status ?? "").trim().toLowerCase();
  if (!key || key === "in_review") {
    return "border-slate-200 bg-slate-50 text-slate-600";
  }
  if (key === "unmatched" || key === "manual_link") {
    return "border-purple-200 bg-purple-50 text-purple-700";
  }
  if (key.includes("approval") || key === "cod_processing") {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  if (key.includes("partial") || key === "hold" || key === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (
    key.includes("return") ||
    key.includes("cancel") ||
    key === "exceptional"
  ) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (key.includes("delivered")) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  return "border-indigo-200 bg-indigo-50 text-indigo-700";
}

export function formatLastSynced(iso?: string | null): string {
  if (!iso) return "Not synced yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Not synced yet";
  return `Last synced ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
}
