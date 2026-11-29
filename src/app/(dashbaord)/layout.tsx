"use client";

import { useState } from "react";
import { ChildrenProps } from "@/types";
import Sidebar from "@/components/dashboard/Sidebar";
import Navbar from "@/components/dashboard/Navbar";

const DashboardLayout = ({ children }: ChildrenProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden">
          <div className="absolute -top-32 left-[8%] h-72 w-72 rounded-full bg-indigo-300/25 blur-3xl animate-float-orb" />
          <div
            className="absolute -top-24 right-[12%] h-80 w-80 rounded-full bg-violet-300/20 blur-3xl animate-float-orb"
            style={{ animationDelay: "-5s" }}
          />
          <div className="dash-grid grid-fade absolute inset-0 opacity-60" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-slate-50" />
        </div>
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="relative flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
