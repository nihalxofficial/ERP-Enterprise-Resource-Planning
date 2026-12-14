"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { setActiveWooStore } from "@/lib/action/stores";
import {
  fetchNotificationCount,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/action/notifications";
import { getErrorMessage } from "@/lib/core/errors";
import type { WooStoreOption } from "@/lib/api/stores";

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "just now";
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  return `${Math.floor(diff / day)}d ago`;
}

export default function NotificationBell({
  stores,
  currentStoreId,
}: {
  stores: WooStoreOption[];
  currentStoreId: number | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const loadedOnce = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const refreshCount = useCallback(async () => {
    try {
      const result = await fetchNotificationCount();
      setUnread(result.unread);
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    void refreshCount();
    const timer = window.setInterval(() => void refreshCount(), 25_000);
    return () => window.clearInterval(timer);
  }, [refreshCount]);

  const load = async (nextPage: number) => {
    setLoading(true);
    try {
      const data = await fetchNotifications(nextPage);
      setItems((current) => {
        if (nextPage === 1) return data.rows;
        const seen = new Set(current.map((row) => row.id));
        return [...current, ...data.rows.filter((row) => !seen.has(row.id))];
      });
      setPage(data.page);
      setHasMore(data.page < data.totalPages);
      loadedOnce.current = true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Notifications could not load."));
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void load(1);
  };

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (loading || !hasMore) return;
    const el = event.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) {
      void load(page + 1);
    }
  };

  const openItem = async (item: AppNotification) => {
    setOpen(false);
    if (!item.isRead) {
      markNotificationRead(item.id).catch(() => undefined);
      setItems((current) =>
        current.map((row) =>
          row.id === item.id ? { ...row, isRead: true } : row,
        ),
      );
      setUnread((current) => Math.max(0, current - 1));
    }
    if (item.storeId && item.storeId !== currentStoreId) {
      await setActiveWooStore(item.storeId).catch(() => undefined);
    }
    router.push(item.link);
    router.refresh();
  };

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems((current) => current.map((row) => ({ ...row, isRead: true })));
      setUnread(0);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not mark notifications read."));
    }
  };

  const storeName = (storeId: number | null) => {
    if (!storeId) return "";
    return stores.find((store) => store.id === storeId)?.name ?? `Store ${storeId}`;
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label="Notifications"
        onClick={toggle}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {(
        <div
          aria-hidden={!open}
          className={`fixed right-2 top-[68px] z-50 w-80 max-w-[calc(100vw-1rem)] origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl transition-all duration-200 ease-out sm:right-4 ${
            open
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-2 scale-95 opacity-0"
          }`}
        >
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
              <div>
                <p className="text-xs font-bold text-slate-900">Notifications</p>
                <p className="text-[9px] font-medium text-slate-400">Last 7 days</p>
              </div>
              <button
                type="button"
                onClick={markAll}
                className="cursor-pointer text-[10px] font-semibold text-indigo-600 hover:underline"
              >
                Mark all read
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto" onScroll={onScroll}>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openItem(item)}
                  className={`flex w-full cursor-pointer items-start gap-2 border-b border-slate-100 px-3 py-2.5 text-left last:border-0 hover:bg-slate-50 ${
                    item.isRead ? "" : "bg-indigo-50/40"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.isRead ? "bg-transparent" : "bg-rose-500"
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold text-slate-800">
                      {storeName(item.storeId)
                        ? `${storeName(item.storeId)} — `
                        : ""}
                      {item.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                      {item.message}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-slate-400">
                      {relativeTime(item.createdAt)}
                    </span>
                  </span>
                </button>
              ))}
              {items.length === 0 && !loading && (
                <p className="px-3 py-8 text-center text-[11px] text-slate-400">
                  No activity in the last 7 days.
                </p>
              )}
              {loading && (
                <div className="flex items-center justify-center gap-2 py-3 text-[11px] text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading…
                </div>
              )}
            </div>
            {hasMore && !loading && (
              <button
                type="button"
                onClick={() => void load(page + 1)}
                className="block w-full cursor-pointer border-t border-slate-100 bg-white px-3 py-2.5 text-center text-[10px] font-semibold text-indigo-600 hover:bg-indigo-50/50"
              >
                Load older notifications
              </button>
            )}
          </div>
      )}
    </div>
  );
}