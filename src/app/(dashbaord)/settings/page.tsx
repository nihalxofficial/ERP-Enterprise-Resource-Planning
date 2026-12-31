import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  Activity,
  BadgeInfo,
  DatabaseBackup,
  KeyRound,
  Settings2,
  ShieldCheck,
  Store,
} from "lucide-react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { getCurrentPermissions } from "@/lib/core/session";

const CARDS = [
  {
    href: "/settings/information",
    permission: "",
    title: "Information",
    copy: "View email, status and employee code; update your basic profile.",
    Icon: BadgeInfo,
    implemented: true,
    employeeOnly: true,
  },
  {
    href: "/settings/general",
    title: "General",
    copy: "Site name, slug, logo URL, contact details and footer copyright.",
    Icon: Settings2,
    implemented: true,
    adminOnly: true,
  },
  {
    href: "/settings/permissions",
    permission: "managePermissions",
    title: "Role permissions",
    copy: "Admin, employee, and user permission matrix.",
    Icon: ShieldCheck,
    implemented: true,
  },
  {
    href: "/settings/activity",
    permission: "viewActivity",
    title: "Activity log",
    copy: "Audit trail for ERP operations.",
    Icon: Activity,
    implemented: true,
  },
  {
    href: "/settings/stores",
    permission: "manageStore",
    title: "Store management",
    copy: "Multi-store WooCommerce & SteadFast credentials and connection checks.",
    Icon: Store,
    implemented: true,
  },
  {
    href: "/settings/backup",
    permission: "manageBackup",
    title: "Backup & restore",
    copy: "Create DB snapshots, schedule daily/weekly backups, download, and restore.",
    Icon: DatabaseBackup,
    implemented: true,
  },
  {
    href: "/settings/password",
    permission: "",
    title: "Password",
    copy: "Update your account password and revoke other active sessions.",
    Icon: KeyRound,
    implemented: true,
  },
];

async function SettingsContent() {
  await connection();
  const { user } = await getCurrentPermissions();
  const isAdmin = user.role === "admin";
  const cards = CARDS.filter((card) =>
    isAdmin
      ? !("employeeOnly" in card && card.employeeOnly)
      : !card.adminOnly && !card.permission,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Workspace access, password, audit, store, and backup settings.
        </p>
      </div>

      {cards.length === 0 ? (
        <div className="soft-panel rounded-2xl p-6 text-sm text-slate-500">
          No settings pages are available for your role.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ href, title, copy, Icon, implemented }) => (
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
              <p className="mt-1 text-[10px] leading-5 text-slate-500">
                {copy}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <SettingsContent />
    </Suspense>
  );
}
