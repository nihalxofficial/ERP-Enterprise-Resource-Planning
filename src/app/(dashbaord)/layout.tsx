"use client";

import { Suspense, useState } from "react";
import { ChildrenProps } from "@/types";
import Sidebar from "@/components/dashboard/Sidebar";
import Navbar from "@/components/dashboard/Navbar";

const DashboardLayout = ({ children }: ChildrenProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="shell-gradient flex min-h-screen text-slate-900">
      <Suspense fallback={null}>
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </Suspense>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="relative flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
