import Link from "next/link";
import {
  Activity,
  DatabaseBackup,
  ShieldCheck,
  Store,
} from "lucide-react";

const CARDS = [
  {
    href: "/settings/permissions",
    title: "Role permissions",
    copy: "Admin, employee, and user permission matrix.",
    Icon: ShieldCheck,
    implemented: true,
  },
  {
    href: "/settings/activity",
    title: "Activity log",
    copy: "Audit trail for ERP operations.",
    Icon: Activity,
    implemented: true,
  },
  {
    href: "/settings/stores",
    title: "Store management",
    copy: "Multiple-store interface preview.",
    Icon: Store,
    implemented: false,
  },
  {
    href: "/settings/backup",
    title: "Backup & restore",
    copy: "Backup interface preview.",
    Icon: DatabaseBackup,
    implemented: false,
  },
];

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Workspace access, audit, store, and backup settings.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map(({ href, title, copy, Icon, implemented }) => (
          <Link
            key={href}
            href={href}
            className="soft-panel rounded-2xl p-4 hover:text-indigo-600"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-slate-500">
                {implemented ? "Live" : "UI only"}
              </span>
            </div>
            <p className="mt-3 text-sm font-bold text-slate-900">{title}</p>
            <p className="mt-1 text-[10px] leading-5 text-slate-500">{copy}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
