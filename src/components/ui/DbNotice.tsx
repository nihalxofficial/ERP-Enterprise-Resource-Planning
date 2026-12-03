"use client";

import { Database } from "lucide-react";

interface DbNoticeProps {
  title?: string;
  message: string;
}

export default function DbNotice({
  title = "Database required",
  message,
}: DbNoticeProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-700"
    >
      <Database className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
      <div>
        <span className="font-bold">{title}: </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
