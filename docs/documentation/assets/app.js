const icon = {
  overview:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  dashboard:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M4 13h6V4H4v9Z"/><path d="M14 20h6v-9h-6v9Z"/><path d="M4 20h6v-3H4v3Z"/><path d="M14 7h6V4h-6v3Z"/></svg>',
  orders:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H7"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
  products:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21"/></svg>',
  customers:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  courier:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
  accounts:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M3 7h18v12H3z"/><path d="M3 10h18"/><path d="M16 15h2"/></svg>',
  employees:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M16 11h6"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-3v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4v-3h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h3v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v3h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  auth:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/></svg>',
  gaps:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 17h.01"/></svg>',
  integrations:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M9 7V4M15 7V4M7 7h10v5a5 5 0 0 1-10 0V7ZM12 17v3"/></svg>',
  faq:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.2 2c-.9.7-1.7 1.2-1.7 2.5M12 17h.01"/></svg>',
};

const pages = [
  { id: "index", href: "index.html", label: "Overview", group: "Overview", icon: icon.overview },
  { id: "dashboard", href: "dashboard.html", label: "Dashboard", group: "Pages", icon: icon.dashboard },
  { id: "orders", href: "orders.html", label: "Orders", group: "Pages", icon: icon.orders },
  { id: "products", href: "products.html", label: "Inventory", group: "Pages", icon: icon.products },
  { id: "reports", href: "reports.html", label: "Reports", group: "Pages", icon: icon.dashboard },
  { id: "customers", href: "customers.html", label: "Customers", group: "Pages", icon: icon.customers },
  { id: "courier", href: "courier.html", label: "Courier", group: "Pages", icon: icon.courier },
  { id: "accounts", href: "accounts.html", label: "Accounts", group: "Pages", icon: icon.accounts },
  { id: "employees", href: "employees.html", label: "Employees", group: "Pages", icon: icon.employees },
  { id: "settings", href: "settings.html", label: "Settings", group: "Pages", icon: icon.settings },
  { id: "auth", href: "auth.html", label: "Login & roles", group: "Pages", icon: icon.auth },
  { id: "gaps", href: "gaps.html", label: "Not built / impossible", group: "Reference", icon: icon.gaps },
  { id: "integrations", href: "integrations.html", label: "Woo + SteadFast", group: "Reference", icon: icon.integrations },
  { id: "faq", href: "faq.html", label: "Global FAQ", group: "Reference", icon: icon.faq },
];

const current = document.body.dataset.page || "index";
const groups = ["Overview", "Pages", "Reference"];

const header = document.getElementById("site-header");
if (header) {
  header.className = "sticky top-0 z-40";
  header.innerHTML = `
    <header class="soft border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="index.html" class="flex items-center gap-3">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">E</span>
          <span>
            <span class="block text-sm font-extrabold tracking-tight text-slate-900">Commerce ERP</span>
            <span class="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Page documentation</span>
          </span>
        </a>
        <div class="hidden items-center gap-2 text-[11px] font-semibold text-slate-500 sm:flex">
          <span class="pill rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">Implemented + scope</span>
          <span class="pill rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">Updated 05 Dec 2026</span>
        </div>
      </div>
      <div id="site-mobile-nav" class="border-t border-slate-100 px-4 py-2 lg:hidden"></div>
    </header>
  `;
}

const sidebar = document.getElementById("site-sidebar");
if (sidebar) {
  sidebar.className = "hidden w-60 shrink-0 lg:block";

  const sections = groups
    .map((group) => {
      const links = pages
        .filter((page) => page.group === group)
        .map((page) => {
          const active = page.id === current;
          return `
            <a href="${page.href}" class="nav-link flex items-center gap-2.5 rounded-lg px-2.5 py-2 ${
              active
                ? "is-active text-white"
                : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
            }">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
              }">${page.icon}</span>
              <span class="flex-1 text-[12px] font-semibold">${page.label}</span>
              ${active ? '<span class="h-1.5 w-1.5 rounded-full bg-white"></span>' : ""}
            </a>
          `;
        })
        .join("");

      return `
        <div>
          <p class="mb-1.5 px-2.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">${group}</p>
          <div class="space-y-1">${links}</div>
        </div>
      `;
    })
    .join("");

  sidebar.innerHTML = `
    <nav class="soft sticky top-24 rounded-2xl border border-slate-200 bg-white p-3">
      <div class="mb-4 flex items-center gap-2.5 rounded-xl bg-slate-50 px-2.5 py-2">
        <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>
        </span>
        <span>
          <span class="block text-[11px] font-bold text-slate-900">Documentation</span>
          <span class="block text-[9px] font-semibold uppercase tracking-wider text-slate-400">v1 · Dec 2026</span>
        </span>
      </div>

      <div class="space-y-4">${sections}</div>

      <a href="faq.html" class="mt-4 block rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2.5 hover:bg-indigo-100">
        <span class="block text-[10px] font-bold uppercase tracking-wider text-indigo-600">Need help?</span>
        <span class="mt-0.5 block text-[11px] font-semibold text-indigo-800">Read the Global FAQ →</span>
      </a>
    </nav>
  `;
}

const main = document.querySelector("main");
if (main) {
  const index = pages.findIndex((page) => page.id === current);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const arrowLeft =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>';
  const arrowRight =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const links = [
    previous
      ? `<a href="${previous.href}" class="soft flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[12px] font-semibold text-slate-600 hover:text-indigo-600">
           <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">${arrowLeft}</span>
           <span><span class="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Previous</span>${previous.label}</span>
         </a>`
      : "<span></span>",
    next
      ? `<a href="${next.href}" class="soft flex items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right text-[12px] font-semibold text-slate-600 hover:text-indigo-600">
           <span><span class="block text-[9px] font-bold uppercase tracking-wider text-slate-400">Next</span>${next.label}</span>
           <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">${arrowRight}</span>
         </a>`
      : "<span></span>",
  ];

  main.insertAdjacentHTML(
    "beforeend",
    `<nav class="grid gap-3 sm:grid-cols-2">${links.join("")}</nav>`,
  );
}

const backToTop = document.createElement("button");
backToTop.type = "button";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.className =
  "soft-lg pointer-events-none fixed bottom-5 right-5 z-50 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-indigo-600 text-white opacity-0 transition-all duration-200 hover:bg-indigo-700";
backToTop.innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
document.body.appendChild(backToTop);

const toggleBackToTop = () => {
  const visible = window.scrollY > 320;
  backToTop.classList.toggle("pointer-events-none", !visible);
  backToTop.classList.toggle("opacity-0", !visible);
  backToTop.classList.toggle("translate-y-2", !visible);
};

window.addEventListener("scroll", toggleBackToTop, { passive: true });
backToTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);
toggleBackToTop();

const mobile = document.getElementById("site-mobile-nav");
if (mobile) {
  mobile.innerHTML = `
    <div class="flex gap-1.5 overflow-x-auto pb-1">
      ${pages
        .map((page) => {
          const active = page.id === current;
          return `
            <a href="${page.href}" class="nav-link flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
              active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-50"
            }">
              <span class="h-1.5 w-1.5 rounded-full ${active ? "bg-white" : "bg-slate-300"}"></span>
              ${page.label}
            </a>
          `;
        })
        .join("")}
    </div>
  `;
}