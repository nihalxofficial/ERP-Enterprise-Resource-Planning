import type { ComponentType, ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import erpLogo from "@/assets/erp-logo.png";
import { connection } from "next/server";
import SignOutButton from "@/components/auth/SignOutButton";
import SoftPage from "@/components/ui/SoftPage";
import { getUserSession } from "@/lib/core/session";
import { getAppSettings } from "@/lib/settings/app-settings";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Boxes,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { appName } = await getAppSettings();
  return {
    title: `${appName} — Run your operation with clarity`,
    description:
      "A connected operations suite for WooCommerce and SteadFast teams. Orders, parcels, profit, and analytics in one calm control room.",
  };
}

type IconComponent = ComponentType<{ className?: string }>;
type Tone = "indigo" | "violet" | "emerald" | "amber" | "sky" | "rose";

const TONE_STYLES: Record<Tone, { icon: string }> = {
  indigo: { icon: "bg-indigo-50 text-indigo-600" },
  violet: { icon: "bg-violet-50 text-violet-600" },
  emerald: { icon: "bg-emerald-50 text-emerald-600" },
  amber: { icon: "bg-amber-50 text-amber-600" },
  sky: { icon: "bg-sky-50 text-sky-600" },
  rose: { icon: "bg-rose-50 text-rose-600" },
};

const TRUST_ITEMS: Array<{
  Icon: IconComponent;
  title: string;
  copy: string;
}> = [
  {
    Icon: Store,
    title: "WooCommerce native",
    copy: "Read-only order and sales sync",
  },
  {
    Icon: Truck,
    title: "SteadFast aware",
    copy: "Parcel status, not guesswork",
  },
  {
    Icon: Wallet,
    title: "COGS-backed profit",
    copy: "Coverage-aware gross profit",
  },
  {
    Icon: ShieldCheck,
    title: "Server-side secure",
    copy: "Keys never reach the client",
  },
];

const PREVIEW_METRICS: Array<{
  label: string;
  value: string;
  source: "WOO" | "SF";
}> = [
  { label: "Orders", value: "1,480", source: "WOO" },
  { label: "Delivered", value: "842", source: "SF" },
  { label: "Gross profit", value: "৳4.6L", source: "WOO" },
];

interface Feature {
  Icon: IconComponent;
  title: string;
  copy: string;
  tone: Tone;
}

const FEATURES: Feature[] = [
  {
    Icon: ShoppingBag,
    title: "Orders in one lane",
    copy: "Follow the full order lifecycle — pending, confirmed, shipped, delivered, and cancelled — without hopping between tabs.",
    tone: "indigo",
  },
  {
    Icon: Truck,
    title: "Courier intelligence",
    copy: "Read SteadFast parcel status from the plugin metadata already attached to your WooCommerce orders.",
    tone: "violet",
  },
  {
    Icon: TrendingUp,
    title: "Profit without guesswork",
    copy: "Use stored COGS profit with product-cost fallback. Missing costs are flagged, never silently treated as zero.",
    tone: "emerald",
  },
  {
    Icon: BarChart3,
    title: "Analytics that explain",
    copy: "Daily, weekly, and monthly sales with the exact source behind every number and a clear refreshed-at stamp.",
    tone: "sky",
  },
  {
    Icon: RotateCcw,
    title: "Built for exceptions",
    copy: "Partial deliveries, uncached parcels, and incomplete costs stay visible instead of disappearing into an empty card.",
    tone: "amber",
  },
  {
    Icon: ShieldCheck,
    title: "Secure by composition",
    copy: "WooCommerce credentials stay on the server. The browser receives the numbers, never the keys.",
    tone: "rose",
  },
];

const MODULES: Array<{
  Icon: IconComponent;
  label: string;
  detail: string;
}> = [
  { Icon: ShoppingCart, label: "Orders", detail: "Lifecycle" },
  { Icon: Store, label: "WooCommerce", detail: "Store sync" },
  { Icon: Truck, label: "SteadFast", detail: "Parcels" },
  { Icon: Users, label: "Customers", detail: "Directory" },
  { Icon: Boxes, label: "Inventory", detail: "Stock" },
  { Icon: Wallet, label: "Accounts", detail: "Cashflow" },
  { Icon: UserCog, label: "Employees", detail: "Team" },
  { Icon: BarChart3, label: "Reports", detail: "Signals" },
  { Icon: RefreshCw, label: "Automation", detail: "Routines" },
  { Icon: BellRing, label: "Notifications", detail: "Alerts" },
  { Icon: Settings, label: "Settings", detail: "Control" },
];

interface Step {
  Icon: IconComponent;
  number: string;
  title: string;
  copy: string;
  tag: string;
}

const STEPS: Step[] = [
  {
    Icon: Store,
    number: "01",
    title: "Connect your store",
    copy: "Add read-only WooCommerce keys once. Orders, sales, and status totals start flowing into the suite.",
    tag: "One-time setup",
  },
  {
    Icon: Truck,
    number: "02",
    title: "Bring couriers into view",
    copy: "The SteadFast plugin writes parcel status back to WooCommerce. The dashboard picks up the trail automatically.",
    tag: "Plugin-synced",
  },
  {
    Icon: TrendingUp,
    number: "03",
    title: "See the real picture",
    copy: "Track fulfilment, delivery ratios, and COGS-backed profit with explicit missing-data states.",
    tag: "Always visible",
  },
];

function SourcePill({ source }: { source: "WOO" | "SF" }) {
  const isWoo = source === "WOO";

  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
        isWoo
          ? "border-indigo-200 bg-indigo-50 text-indigo-600"
          : "border-teal-200 bg-teal-50 text-teal-700"
      }`}
    >
      {source}
    </span>
  );
}

function SectionKicker({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-4 w-1 rounded-full bg-indigo-500" />
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        {children}
      </span>
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const style = TONE_STYLES[feature.tone];
  const Icon = feature.Icon;

  return (
    <div className="soft-panel rounded-3xl border border-slate-200/70 bg-white/90 p-6">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-lg ${style.icon}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 text-sm font-bold tracking-tight text-slate-900">
        {feature.title}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        {feature.copy}
      </p>
    </div>
  );
}

const STEP_TONES = [
  {
    badge: "from-indigo-500 to-violet-500",
    soft: "border-indigo-100 bg-indigo-50/80 text-indigo-600",
    bar: "bg-indigo-500",
    orb: "bg-indigo-300/30",
  },
  {
    badge: "from-emerald-400 to-teal-500",
    soft: "border-emerald-100 bg-emerald-50/80 text-emerald-600",
    bar: "bg-emerald-500",
    orb: "bg-emerald-300/30",
  },
  {
    badge: "from-amber-400 to-orange-500",
    soft: "border-amber-100 bg-amber-50/80 text-amber-600",
    bar: "bg-amber-500",
    orb: "bg-amber-300/30",
  },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  const Icon = step.Icon;
  const tone = STEP_TONES[index % STEP_TONES.length];

  return (
    <div className="relative">
      {index < STEPS.length - 1 && (
        <span
          aria-hidden
          className="absolute -right-3 top-8 hidden h-px w-6 border-t border-dashed border-slate-300 lg:block"
        />
      )}
      <div className="soft-panel relative h-full overflow-hidden rounded-[1.75rem] p-5">
        <span
          aria-hidden
          className={`absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl ${tone.orb}`}
        />
        <Icon className="absolute -bottom-3 -right-2 h-16 w-16 text-slate-900 opacity-[0.045]" />

        <div className="relative flex items-start justify-between gap-3">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-[0_16px_32px_-20px_rgba(15,23,42,0.6)] ${tone.badge}`}
          >
            {step.number}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] ${tone.soft}`}
          >
            {step.tag}
          </span>
        </div>

        <div className="relative mt-5 flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${tone.soft}`}
          >
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="text-sm font-bold tracking-tight text-slate-900">
            {step.title}
          </h3>
        </div>

        <p className="relative mt-3 text-xs leading-relaxed text-slate-500">
          {step.copy}
        </p>

        <div className="relative mt-5">
          <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <span>Step {index + 1}</span>
            <span>{index + 1} / {STEPS.length}</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${tone.bar}`}
              style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const HomePage = async () => {
  await connection();
  const user = await getUserSession();
  const { appName, slogan } = await getAppSettings();

  return (
    <SoftPage className="text-slate-900">
      <header className="sticky top-0 z-50 border-b border-white/70 bg-white/70 shadow-[0_18px_50px_-42px_rgba(67,56,202,0.55)] backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            <Image
              src={erpLogo}
                alt={appName}
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-contain"
              priority
            />
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                {appName}
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Operations Suite
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[12px] font-semibold text-slate-600 md:flex">
            <a href="#features" className="hover:text-indigo-600">
              Features
            </a>
            <a href="#modules" className="hover:text-indigo-600">
              Modules
            </a>
            <a href="#workflow" className="hover:text-indigo-600">
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-[11px] font-bold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                >
                  <span className="hidden sm:inline">Open dashboard</span>
                  <span className="sm:hidden">Dashboard</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <SignOutButton />
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex h-9 items-center rounded-xl border border-indigo-100 bg-white/90 px-3.5 text-[11px] font-bold text-slate-700 shadow-[0_10px_24px_-20px_rgba(79,70,229,0.6)] backdrop-blur transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-[0_14px_28px_-18px_rgba(79,70,229,0.55)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 px-3.5 text-[11px] font-bold text-white shadow-[0_14px_28px_-16px_rgba(79,70,229,0.9)] transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700"
                >
                  <span className="hidden sm:inline">Create account</span>
                  <span className="sm:hidden">Register</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
          <div className="soft-panel-lg rounded-3xl border border-slate-200/70 bg-white/90 p-6 sm:p-10 lg:p-14">
            <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Commerce operations, connected
                </span>

                <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
                  Run your commerce with{" "}
                  <span className="text-indigo-600">total clarity.</span>
                </h1>

                <p className="mt-5 max-w-xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Orders, couriers, cash, and customers in one calm control room.
                  {appName} connects your WooCommerce store and SteadFast
                  operation — so every number has a source and every gap stays
                  visible.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={user ? "/dashboard" : "/auth/login"}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 px-5 py-3 text-xs font-bold text-white shadow-[0_18px_34px_-20px_rgba(79,70,229,0.95)] transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                  >
                    {user ? "Open dashboard" : "Sign in"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {user ? (
                    <a
                      href="#features"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                    >
                      See what&apos;s inside
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href="/auth/register"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                    >
                      Create account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>

                <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-medium text-slate-500">
                  {["Read-only sync", "Server-side keys", "No silent zeros"].map(
                    (item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-emerald-500" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div>
                <div className="soft-panel rounded-2xl border border-slate-200/70 bg-white/90 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="text-[11px] font-semibold text-slate-700">
                        Operations pulse
                      </span>
                    </div>
                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      Preview
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {PREVIEW_METRICS.map((metric) => (
                      <div
                        key={metric.label}
                        className="soft-panel-inset rounded-xl border border-slate-200/70 bg-white/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                            {metric.label}
                          </span>
                          <SourcePill source={metric.source} />
                        </div>
                        <p className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                          {metric.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 soft-panel-inset rounded-xl border border-slate-200/70 bg-white/70 p-3">
                    <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      <span>Revenue rhythm</span>
                      <span>Last 7 days</span>
                    </div>
                    <svg
                      viewBox="0 0 340 104"
                      className="mt-2 h-24 w-full"
                      role="img"
                      aria-label="Sample sales trend"
                    >
                      <path
                        d="M0 84 C 26 80, 42 60, 68 66 S 106 46, 136 54 S 178 32, 210 40 S 256 18, 286 26 S 324 10, 340 14 L 340 104 L 0 104 Z"
                        fill="#e0e7ff"
                      />
                      <path
                        d="M0 84 C 26 80, 42 60, 68 66 S 106 46, 136 54 S 178 32, 210 40 S 256 18, 286 26 S 324 10, 340 14"
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="340" cy="14" r="3" fill="#6366f1" />
                    </svg>
                    <div className="flex justify-between text-[8px] font-medium text-slate-400">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (day) => (
                          <span key={day}>{day}</span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="soft-panel-inset rounded-xl border border-slate-200/70 bg-white/70 p-3">
                      <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                        <span>Delivery</span>
                        <span className="text-emerald-600">89.3%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full w-[89%] rounded-full bg-emerald-500" />
                      </div>
                    </div>
                    <div className="soft-panel-inset rounded-xl border border-slate-200/70 bg-white/70 p-3">
                      <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                        <span>COGS coverage</span>
                        <span className="text-indigo-600">76%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full w-[76%] rounded-full bg-indigo-500" />
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-center text-[8px] font-medium uppercase tracking-[0.16em] text-slate-400">
                    Sample preview · illustrative values
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="soft-panel grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-200/70 sm:grid-cols-4">
            {TRUST_ITEMS.map(({ Icon, title, copy }) => (
              <div key={title} className="bg-white/70 p-4 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-indigo-600" />
                <p className="mt-2 text-[11px] font-bold text-slate-900">
                  {title}
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                  {copy}
                </p>
              </div>
            ))}
          </div>
        </div>

        <section
          id="features"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <SectionKicker>Why Commerce ERP</SectionKicker>
            <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Every moving part.{" "}
              <span className="text-indigo-600">One clean signal.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Built for the messy middle of commerce — when orders, couriers, and
              costs all need to agree before you can trust the number on the
              screen.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
        </section>

        <section
          id="modules"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"
        >
          <div className="soft-panel rounded-3xl border border-slate-200/70 bg-white/90 p-6 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.25fr] lg:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-4 w-1 rounded-full bg-indigo-500" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Inside the suite
                  </span>
                </div>
                <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Your entire operation, under one roof.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                  Every module is a room in the same building. Move from an order
                  to its courier trail to its profit without losing context.
                </p>
                <Link
                  href={user ? "/dashboard" : "/auth/login"}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-[11px] font-bold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                >
                  {user ? "Open dashboard" : "Sign in to open dashboard"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  11 modules · WOO + SF + COGS
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MODULES.map(({ Icon, label, detail }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-50 text-slate-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-semibold text-slate-900">
                        {label}
                      </span>
                      <span className="block text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                        {detail}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="workflow"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <SectionKicker>How it comes together</SectionKicker>
            <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From connection to clarity in three moves.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              No migration project. No parallel spreadsheet. Connect the sources
              you already use and let the suite do the reconciliation.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 px-6 py-12 text-center text-white shadow-[0_40px_90px_-48px_rgba(79,70,229,0.8)] sm:px-10 sm:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100">
                <Sparkles className="h-3 w-3" />
                Ready when you are
              </span>
              <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                Bring your operation into focus.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                Open the dashboard and see the store as it actually runs — with
                sources labelled, gaps visible, and every card connected to the
                data behind it.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/auth/login"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {user ? "Open dashboard" : "Sign in"}
                </Link>
                {user ? (
                  <a
                    href="#modules"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-5 py-3 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    Explore the modules
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-5 py-3 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    Create account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-indigo-100/80">
                WooCommerce · SteadFast · COGS · Server-side
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/70 bg-white/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
              <Sparkles className="h-3 w-3" />
            </span>
            Commerce ERP
            <span className="font-normal text-slate-400">· {slogan}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#features" className="hover:text-indigo-600">
              Features
            </a>
            <a href="#modules" className="hover:text-indigo-600">
              Modules
            </a>
            <Link
              href={user ? "/dashboard" : "/auth/login"}
              className="hover:text-indigo-600"
            >
              {user ? "Dashboard" : "Sign in"}
            </Link>
          </div>
          <p className="text-slate-400">© 2026 Commerce ERP</p>
        </div>
      </footer>
    </SoftPage>
  );
};

export default HomePage;
