"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, SearchField } from "@heroui/react";
import { ChevronRight, Menu } from "lucide-react";
import erpLogo from "@/assets/erp-logo.png";
import SignOutButton from "@/components/auth/SignOutButton";
import NotificationBell from "@/components/dashboard/NotificationBell";
import WooStoreSelect from "@/components/dashboard/WooStoreSelect";
import { NAV_SUBLINKS } from "@/lib/sidebar-sublinks";
import type { WooStoreOption } from "@/lib/api/stores";

interface NavbarProps {
  onMenuClick: () => void;
  user: {
    name: string;
    email: string;
    role: string;
  };
  permissions: Record<string, unknown>;
  wooStores?: WooStoreOption[];
  wooStoreId?: number | null;
  appName?: string;
}

interface SearchPageItem {
  label: string;
  section: string;
  href: string;
}

const SECTION_LABELS: Record<string, string> = {
  orders: "Orders",
  products: "Inventory",
  customers: "Customers",
  courier: "Courier",
  accounts: "Accounts",
  employees: "Employees",
  settings: "Settings",
};

const TOP_LEVEL_PAGES: Array<SearchPageItem & { permission?: string }> = [
  { label: "Dashboard", section: "Overview", href: "/dashboard" },
  { label: "Reports", section: "Analytics", href: "/reports", permission: "viewReports" },
  { label: "Settings", section: "System", href: "/settings" },
];

export default function Navbar({ onMenuClick, user, permissions, wooStores = [], wooStoreId = null, appName = "Commerce ERP" }: NavbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const searchablePages = useMemo<SearchPageItem[]>(() => {
    const items: SearchPageItem[] = [];

    for (const page of TOP_LEVEL_PAGES) {
      if (!page.permission || Boolean(permissions[page.permission])) {
        items.push({
          label: page.label,
          section: page.section,
          href: page.href,
        });
      }
    }

    for (const [key, links] of Object.entries(NAV_SUBLINKS)) {
      const section = SECTION_LABELS[key] ?? key;
      for (const link of links) {
        if (link.permission && !Boolean(permissions[link.permission])) {
          continue;
        }
        items.push({
          label: link.label,
          section,
          href: link.href,
        });
      }
    }

    return items;
  }, [permissions]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchablePages.slice(0, 8);
    return searchablePages
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.section.toLowerCase().includes(q) ||
          item.href.toLowerCase().includes(q),
      )
      .slice(0, 10);
  }, [query, searchablePages]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 shadow-[0_12px_30px_-28px_rgba(15,23,42,0.45)] backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-sm hover:bg-slate-50 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Image
            src={erpLogo}
            alt={appName}
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-lg object-contain lg:hidden"
            priority
          />

          <div className="min-w-0">
            <div className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:flex">
              <span className="text-slate-400">ERP</span>
              <ChevronRight className="h-3 w-3 text-slate-300" />
              <span className="text-indigo-600">Dashboard</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Dashboard
              </h1>
              <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
              <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Operations overview
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={containerRef} className="relative hidden md:block">
            <SearchField
              aria-label="Search dashboard pages"
              className="w-64 xl:w-72"
              value={query}
              onChange={(val) => {
                setQuery(val);
                setActiveIndex(0);
                setOpen(true);
              }}
              onClear={() => {
                setQuery("");
                setActiveIndex(0);
              }}
            >
              <SearchField.Group className="h-9 rounded-xl border border-slate-200/80 bg-slate-50/80 pr-2">
                <SearchField.SearchIcon />
                <SearchField.Input
                  ref={inputRef}
                  placeholder="Search pages..."
                  className="min-w-0 flex-1 text-[13px]"
                  onFocus={() => {
                    setActiveIndex(0);
                    setOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setOpen(false);
                      inputRef.current?.blur();
                    } else if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setActiveIndex((prev) =>
                        results.length > 0 ? (prev + 1) % results.length : 0,
                      );
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      setActiveIndex((prev) =>
                        results.length > 0
                          ? (prev - 1 + results.length) % results.length
                          : 0,
                      );
                    } else if (event.key === "Enter" && results[activeIndex]) {
                      event.preventDefault();
                      navigateTo(results[activeIndex].href);
                    }
                  }}
                />
                {query ? (
                  <SearchField.ClearButton />
                ) : (
                  <kbd className="pointer-events-none hidden shrink-0 whitespace-nowrap rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 xl:inline-block">
                    Ctrl K
                  </kbd>
                )}
              </SearchField.Group>
            </SearchField>

            {(
              <div
                aria-hidden={!open}
                className={`absolute right-0 top-11 z-50 w-72 origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg transition-all duration-200 ease-out ${
                  open
                    ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                    : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                }`}
              >
                {results.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-slate-400">
                    No matching pages found.
                  </p>
                ) : (
                  <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto py-1">
                    {results.map((item, idx) => (
                      <li key={item.href}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(item.href)}
                          className={`flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs transition ${
                            idx === activeIndex
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <div>
                            <p className="font-semibold">{item.label}</p>
                            <p className="text-[10px] text-slate-400">
                              {item.section}
                            </p>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">
                            {item.href}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <NotificationBell stores={wooStores} currentStoreId={wooStoreId} />

          <WooStoreSelect options={wooStores} currentId={wooStoreId} />

          <SignOutButton variant="icon" />

          <span className="hidden h-6 w-px bg-slate-200 sm:block" />

          <Link
            href="/settings/password"
            title="Account & password settings"
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-transparent py-1 pl-1 pr-1.5 hover:bg-slate-50 sm:pr-2.5"
          >
            <span className="relative">
              <Avatar size="sm" className="bg-indigo-600 text-white">
                <Avatar.Fallback className="bg-indigo-600 text-[11px] font-bold text-white">
                  {initials}
                </Avatar.Fallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span className="hidden text-left lg:block">
              <span className="block max-w-[140px] truncate text-xs font-semibold text-slate-900">
                {user.name}
              </span>
              <span className="block text-[10px] font-medium capitalize text-slate-500">
                {user.role}
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
