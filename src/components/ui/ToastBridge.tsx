"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";

function successMessage(path: string, method: string): string {
  if (path === "/api/orders" && method === "POST") return "Order created.";
  if (path === "/api/orders/bulk") return "Orders updated.";
  if (/^\/api\/orders\/[^/]+\/notes$/.test(path)) return "Note added.";
  if (/^\/api\/orders\/[^/]+$/.test(path)) {
    return method === "DELETE" ? "Order deleted." : "Order updated.";
  }

  if (path === "/api/products" && method === "POST") return "Product created.";
  if (path === "/api/products/bulk-stock") return "Stock updated.";
  if (path === "/api/products/bulk-status") return "Product status updated.";
  if (path === "/api/products/restock") return "Stock restored.";
  if (path.includes("/variations")) {
    return method === "DELETE" ? "Variation deleted." : "Variation saved.";
  }
  if (path.startsWith("/api/products/categories")) {
    return method === "DELETE" ? "Category deleted." : "Category saved.";
  }
  if (/^\/api\/products\/[^/]+\/stock$/.test(path)) return "Stock updated.";
  if (/^\/api\/products\/[^/]+$/.test(path)) {
    return method === "DELETE" ? "Product deleted." : "Product updated.";
  }

  if (path === "/api/courier/book") return "Parcel booked.";
  if (path === "/api/courier/returns") return "Return request created.";
  if (path === "/api/courier/pickups") return "Pickup requested.";
  if (path === "/api/uploads/image") return "Image uploaded.";

  return "Action completed.";
}

export default function ToastBridge() {
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (input, init) => {
      const request = input instanceof Request ? input : null;
      const rawUrl = request ? request.url : String(input);
      const url = new URL(rawUrl, window.location.origin);
      const path = url.pathname;
      const method = (init?.method ?? request?.method ?? "GET").toUpperCase();

      const response = await originalFetch(input, init);

      if (method === "GET" || method === "HEAD" || path.startsWith("/api/webhooks")) {
        return response;
      }

      let payload: unknown = null;
      try {
        payload = await response.clone().json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String(payload.error)
            : "Action failed.";
        toast.error(message, { autoClose: 2000 });
        return response;
      }

      const record =
        payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : {};

      if (Number(record.failed ?? 0) > 0) {
        toast.warning(`${record.failed} item(s) failed.`, { autoClose: 2000 });
        return response;
      }

      toast.success(successMessage(path, method), { autoClose: 2000 });
      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}
