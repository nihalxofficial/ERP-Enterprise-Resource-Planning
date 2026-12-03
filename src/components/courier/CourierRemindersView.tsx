"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock } from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";

export default function CourierRemindersView() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/courier")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Exchange &amp; reschedule reminders
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Follow up on scheduled parcel exchanges and customer reschedule dates.
        </p>
      </div>

      <DbNotice message="Database required to create, store, and track Exchange & Reschedule reminders (date, time, parcel info, Pending/Done status, and notifications). SteadFast API has no reminder endpoints." />

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white/90 px-6 py-16 text-center soft-card">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
          <CalendarClock className="h-5 w-5" />
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-800">
          Reminders will activate in the Database phase
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          Once connected to the ERP database, staff can schedule Exchange and Reschedule reminders here and view today&apos;s due list on the Dashboard.
        </p>
      </div>
    </div>
  );
}
