"use client";

import Image from "next/image";
import { Avatar } from "@heroui/react";
import erpLogo from "@/assets/erp-logo.png";
import { Bell, ChevronDown, ChevronRight, Menu, Search } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";

interface NavbarProps {
  onMenuClick: () => void;
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export default function Navbar({ onMenuClick, user }: NavbarProps) {
  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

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
            alt="Commerce ERP"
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
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search orders and parcels"
              placeholder="Search orders, parcels..."
              className="soft-inset h-9 w-56 rounded-xl border border-slate-200/80 bg-slate-50/80 pl-9 pr-12 text-[13px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 xl:w-64"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 xl:block">
              ⌘K
            </kbd>
          </div>

          <button
            type="button"
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          <SignOutButton variant="icon" />

          <span className="hidden h-6 w-px bg-slate-200 sm:block" />

          <button
            type="button"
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
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 lg:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
