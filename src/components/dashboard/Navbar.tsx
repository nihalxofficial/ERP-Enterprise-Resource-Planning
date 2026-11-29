"use client";

import { Avatar } from "@heroui/react";
import { Bell, ChevronDown, ChevronRight, Menu, Search } from "lucide-react";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:text-indigo-600 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:flex">
              <span className="text-slate-400">ERP</span>
              <ChevronRight className="h-3 w-3 text-slate-300" />
              <span className="text-indigo-600">Dashboard</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <h1 className="truncate bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-900 bg-clip-text text-base font-bold tracking-tight text-transparent sm:text-lg">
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
          <div className="group relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
            <input
              type="search"
              placeholder="Search orders, parcels..."
              className="h-9 w-52 rounded-xl border border-slate-200/80 bg-slate-50/80 pl-9 pr-12 text-[13px] text-slate-700 shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:w-64 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 xl:w-64 xl:focus:w-72"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 xl:block">
              ⌘K
            </kbd>
          </div>

          <button
            type="button"
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-md"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            <span className="absolute right-2 top-2 h-2 w-2 animate-ping rounded-full bg-rose-400/70" />
          </button>

          <span className="hidden h-6 w-px bg-slate-200/80 sm:block" />

          <button
            type="button"
            className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-transparent py-1 pl-1 pr-1.5 transition-colors hover:border-slate-200/80 hover:bg-white sm:pr-2.5"
          >
            <span className="relative">
              <Avatar
                size="sm"
                className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white ring-2 ring-white"
              >
                <Avatar.Fallback className="bg-gradient-to-br from-indigo-600 to-violet-600 text-[11px] font-bold text-white">
                  AU
                </Avatar.Fallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span className="hidden text-left lg:block">
              <span className="block text-xs font-semibold text-slate-900">
                Admin User
              </span>
              <span className="block text-[10px] font-medium text-slate-500">
                Operations
              </span>
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-y-0.5 lg:block" />
          </button>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />
    </header>
  );
}
