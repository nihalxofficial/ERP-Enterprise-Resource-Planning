import type { ComponentType, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Boxes,
  CheckCircle2,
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

export const metadata: Metadata = {
  title: "Commerce ERP — Run your operation with clarity",
  description:
    "A connected operations suite for WooCommerce and SteadFast teams. Orders, parcels, profit, and analytics in one calm control room.",
};

type IconComponent = ComponentType<{ className?: string }>;
type Tone = "indigo" | "violet" | "emerald" | "amber" | "sky" | "rose";

const TONE_STYLES: Record<
  Tone,
  { topBar: string; iconBg: string; glow: string; shadow: string }
> = {
  indigo: {
    topBar: "from-indigo-400 via-violet-500 to-violet-600",
    iconBg: "from-indigo-500 to-violet-600",
    glow: "from-indigo-300 to-violet-400",
    shadow: "shadow-indigo-500/30",
  },
  violet: {
    topBar: "from-violet-400 via-fuchsia-500 to-fuchsia-600",
    iconBg: "from-violet-500 to-fuchsia-600",
    glow: "from-violet-300 to-fuchsia-400",
    shadow: "shadow-violet-500/30",
  },
  emerald: {
    topBar: "from-emerald-300 via-emerald-400 to-teal-600",
    iconBg: "from-emerald-400 to-teal-600",
    glow: "from-emerald-300 to-teal-400",
    shadow: "shadow-emerald-500/30",
  },
  amber: {
    topBar: "from-amber-300 via-amber-400 to-orange-500",
    iconBg: "from-amber-400 to-orange-500",
    glow: "from-amber-300 to-orange-400",
    shadow: "shadow-amber-500/30",
  },
  sky: {
    topBar: "from-sky-300 via-blue-400 to-blue-600",
    iconBg: "from-sky-400 to-blue-600",
    glow: "from-sky-300 to-blue-400",
    shadow: "shadow-blue-500/30",
  },
  rose: {
    topBar: "from-rose-300 via-rose-400 to-pink-600",
    iconBg: "from-rose-400 to-pink-600",
    glow: "from-rose-300 to-pink-400",
    shadow: "shadow-rose-500/30",
  },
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
      className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
        isWoo
          ? "border-indigo-300/25 bg-indigo-400/15 text-indigo-200"
          : "border-teal-300/25 bg-teal-400/15 text-teal-200"
      }`}
    >
      {source}
    </span>
  );
}

function SectionKicker({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-4 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500 shadow-sm shadow-indigo-500/40" />
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        {children}
      </span>
    </div>
  );
}

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const style = TONE_STYLES[feature.tone];
  const Icon = feature.Icon;

  return (
    <div
      className="animate-fade-in-up group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200/80 hover:shadow-[0_24px_50px_-28px_rgba(79,70,229,0.45)]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div
        className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.topBar} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
      />
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${style.glow} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-60`}
      />
      <div
        className={`relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${style.iconBg} text-white shadow-lg ${style.shadow} ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="relative mt-5 text-sm font-bold tracking-tight text-slate-900">
        {feature.title}
      </h3>
      <p className="relative mt-2 text-xs leading-relaxed text-slate-500">
        {feature.copy}
      </p>
    </div>
  );
}

function StepCard({ step, index }: { step: Step; index: number }) {
  const Icon = step.Icon;

  return (
    <div
      className="animate-fade-in-up relative z-10 overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(15,23,42,0.3)]"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="flex items-start justify-between">
        <span className="bg-gradient-to-br from-indigo-200 via-violet-300 to-fuchsia-300 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          {step.number}
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 ring-1 ring-white/20">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <h3 className="mt-5 text-sm font-bold tracking-tight text-slate-900">
        {step.title}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">{step.copy}</p>
      <div className="mt-5 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-600">
        <CheckCircle2 className="h-3 w-3" />
        {step.tag}
      </div>
    </div>
  );
}

const HomePage = () => {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] overflow-hidden"
        aria-hidden="true"
      >
        <div className="dash-grid grid-fade absolute inset-0 opacity-60" />
        <div className="animate-float-orb absolute -top-32 left-[8%] h-72 w-72 rounded-full bg-indigo-300/25 blur-3xl" />
        <div
          className="animate-float-orb absolute -top-24 right-[10%] h-80 w-80 rounded-full bg-violet-300/20 blur-3xl"
          style={{ animationDelay: "-5s" }}
        />
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/30 transition-transform duration-300 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
              <span className="absolute -inset-1 -z-10 rounded-2xl bg-indigo-500/20 blur-md" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                Commerce ERP
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Operations Suite
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[12px] font-semibold text-slate-600 md:flex">
            <a href="#features" className="transition-colors hover:text-indigo-600">
              Features
            </a>
            <a href="#modules" className="transition-colors hover:text-indigo-600">
              Modules
            </a>
            <a href="#workflow" className="transition-colors hover:text-indigo-600">
              Workflow
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="group inline-flex h-9 items-center gap-2 rounded-xl bg-slate-900 px-3.5 text-[11px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
          >
            <span className="hidden sm:inline">Open dashboard</span>
            <span className="sm:hidden">Dashboard</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent"
          aria-hidden="true"
        />
      </header>

      <main className="relative">
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
          <div className="landing-hero relative overflow-hidden rounded-[2rem] border border-white/10 px-6 py-10 text-white shadow-[0_40px_100px_-40px_rgba(15,23,42,0.8)] sm:px-10 sm:py-12 lg:px-14 lg:py-16">
            <div
              className="sidebar-grid pointer-events-none absolute inset-0 opacity-[0.06]"
              aria-hidden="true"
            />
            <div
              className="animate-float-orb pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
              <div className="animate-fade-in-up">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100/90 backdrop-blur">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  </span>
                  Commerce operations, connected
                </span>

                <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.7rem]">
                  Run your commerce with{" "}
                  <span className="bg-gradient-to-r from-indigo-200 via-violet-200 to-fuchsia-200 bg-clip-text text-transparent">
                    total clarity.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-pretty text-sm leading-relaxed text-slate-300/90 sm:text-[15px]">
                  Orders, couriers, cash, and customers in one calm control room.
                  Commerce ERP connects your WooCommerce store and SteadFast
                  operation — so every number has a source and every gap stays
                  visible.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/dashboard"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-950/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    Open dashboard
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <a
                    href="#features"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white/85 backdrop-blur transition-all duration-300 hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    See what&apos;s inside
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                </div>

                <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-medium text-slate-400">
                  {["Read-only sync", "Server-side keys", "No silent zeros"].map(
                    (item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div
                className="animate-fade-in-up relative"
                style={{ animationDelay: "120ms" }}
              >
                <div
                  className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 via-violet-500/10 to-emerald-400/10 blur-2xl"
                  aria-hidden="true"
                />
                <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl backdrop-blur-xl">
                  <span className="shine-sweep" aria-hidden="true" />

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                      </span>
                      <span className="text-[11px] font-semibold text-white/80">
                        Operations pulse
                      </span>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/55">
                      Preview
                    </span>
                  </div>

                  <div className="relative mt-4 grid grid-cols-3 gap-2">
                    {PREVIEW_METRICS.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-2xl border border-white/10 bg-white/[0.05] p-3"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-white/40">
                            {metric.label}
                          </span>
                          <SourcePill source={metric.source} />
                        </div>
                        <p className="mt-2 text-lg font-extrabold tracking-tight text-white tabular-nums">
                          {metric.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="relative mt-3 rounded-2xl border border-white/10 bg-[#070b18]/50 p-3">
                    <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-white/35">
                      <span>Revenue rhythm</span>
                      <span>Last 7 days</span>
                    </div>
                    <svg
                      viewBox="0 0 340 104"
                      className="mt-2 h-24 w-full"
                      role="img"
                      aria-label="Sample sales trend"
                    >
                      <defs>
                        <linearGradient
                          id="homeArea"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient
                          id="homeLine"
                          x1="0"
                          y1="0"
                          x2="1"
                          y2="0"
                        >
                          <stop offset="0%" stopColor="#a5b4fc" />
                          <stop offset="100%" stopColor="#f0abfc" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 84 C 26 80, 42 60, 68 66 S 106 46, 136 54 S 178 32, 210 40 S 256 18, 286 26 S 324 10, 340 14 L 340 104 L 0 104 Z"
                        fill="url(#homeArea)"
                      />
                      <path
                        d="M0 84 C 26 80, 42 60, 68 66 S 106 46, 136 54 S 178 32, 210 40 S 256 18, 286 26 S 324 10, 340 14"
                        fill="none"
                        stroke="url(#homeLine)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="340" cy="14" r="3" fill="#f0abfc" />
                    </svg>
                    <div className="flex justify-between text-[8px] font-medium text-white/25">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (day) => (
                          <span key={day}>{day}</span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="relative mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                      <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-white/40">
                        <span>Delivery</span>
                        <span className="text-emerald-300">89.3%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="bar-fill h-full w-[89%] rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" />
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                      <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-white/40">
                        <span>COGS coverage</span>
                        <span className="text-indigo-200">76%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="bar-fill h-full w-[76%] rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-300" />
                      </div>
                    </div>
                  </div>

                  <p className="relative mt-3 text-center text-[8px] font-medium uppercase tracking-[0.16em] text-white/25">
                    Sample preview · illustrative values
                  </p>
                </div>

                <div className="absolute -right-2 top-24 z-20 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0b1024]/90 px-3 py-2 shadow-xl backdrop-blur sm:flex xl:-right-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                  <span className="text-[10px] font-semibold text-white/70">
                    SteadFast synced
                  </span>
                </div>
                <div className="absolute -left-3 bottom-24 z-20 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0b1024]/90 px-3 py-2 shadow-xl backdrop-blur xl:flex">
                  <ShieldCheck className="h-3 w-3 text-indigo-300" />
                  <span className="text-[10px] font-semibold text-white/70">
                    Server-side keys
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/70 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.45)] sm:grid-cols-4">
            {TRUST_ITEMS.map(({ Icon, title, copy }) => (
              <div
                key={title}
                className="group bg-white/95 p-4 backdrop-blur transition-colors duration-200 hover:bg-white"
              >
                <Icon className="h-4 w-4 text-indigo-600 transition-transform duration-200 group-hover:scale-110" />
                <p className="mt-2 text-[11px] font-bold text-slate-900">{title}</p>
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
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                One clean signal.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Built for the messy middle of commerce — when orders, couriers, and
              costs all need to agree before you can trust the number on the
              screen.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </section>

        <section
          id="modules"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"
        >
          <div className="relative overflow-hidden rounded-[2rem] border border-indigo-400/20 bg-[#080c1a] p-6 text-white shadow-[0_30px_80px_-40px_rgba(15,23,42,0.8)] sm:p-10">
            <div
              className="sidebar-grid pointer-events-none absolute inset-0 opacity-[0.05]"
              aria-hidden="true"
            />
            <div
              className="animate-float-orb pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.25fr] lg:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-4 w-1 rounded-full bg-gradient-to-b from-indigo-400 to-fuchsia-400" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-200/60">
                    Inside the suite
                  </span>
                </div>
                <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Your entire operation, under one roof.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                  Every module is a room in the same building. Move from an order
                  to its courier trail to its profit without losing context.
                </p>
                <Link
                  href="/dashboard"
                  className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[11px] font-bold text-slate-900 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Open dashboard
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  11 modules · WOO + SF + COGS
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MODULES.map(({ Icon, label, detail }, index) => (
                  <div
                    key={label}
                    className="animate-fade-in-up group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-all duration-200 hover:border-white/20 hover:bg-white/[0.08]"
                    style={{ animationDelay: `${index * 35}ms` }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-indigo-200 ring-1 ring-white/10 transition-all duration-200 group-hover:bg-white/10 group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-semibold text-white/90">
                        {label}
                      </span>
                      <span className="block text-[8px] font-semibold uppercase tracking-wider text-white/35">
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

          <div className="relative mt-10 grid gap-4 lg:grid-cols-3">
            <div
              className="pointer-events-none absolute left-[10%] right-[10%] top-20 hidden h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent lg:block"
              aria-hidden="true"
            />
            {STEPS.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="landing-hero group relative overflow-hidden rounded-[2rem] border border-white/10 px-6 py-12 text-center text-white shadow-[0_40px_100px_-45px_rgba(15,23,42,0.9)] sm:px-10 sm:py-16">
            <div
              className="sidebar-grid pointer-events-none absolute inset-0 opacity-[0.06]"
              aria-hidden="true"
            />
            <div
              className="animate-float-orb pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl"
              aria-hidden="true"
            />
            <span className="shine-sweep" aria-hidden="true" />

            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100/80 backdrop-blur">
                <Sparkles className="h-3 w-3 text-amber-200" />
                Ready when you are
              </span>
              <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                Bring your operation into focus.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300/80">
                Open the dashboard and see the store as it actually runs — with
                sources labelled, gaps visible, and every card connected to the
                data behind it.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/dashboard"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-slate-900 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Open dashboard
                </Link>
                <a
                  href="#modules"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white/85 backdrop-blur transition-all duration-300 hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Explore the modules
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">
                WooCommerce · SteadFast · COGS · Server-side
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-slate-200/70 bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <Sparkles className="h-3 w-3" />
            </span>
            Commerce ERP
            <span className="font-normal text-slate-400">· Operations Suite</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#features" className="transition-colors hover:text-indigo-600">
              Features
            </a>
            <a href="#modules" className="transition-colors hover:text-indigo-600">
              Modules
            </a>
            <Link
              href="/dashboard"
              className="transition-colors hover:text-indigo-600"
            >
              Dashboard
            </Link>
          </div>
          <p className="text-slate-400">© 2026 Commerce ERP</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
