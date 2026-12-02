const pages = [
  { id: "index", href: "index.html", label: "Overview" },
  { id: "dashboard", href: "dashboard.html", label: "Dashboard" },
  { id: "orders", href: "orders.html", label: "Orders" },
  { id: "products", href: "products.html", label: "Products" },
  { id: "integrations", href: "integrations.html", label: "Woo + SteadFast" },
  { id: "faq", href: "faq.html", label: "Global FAQ" },
];

const current = document.body.dataset.page || "index";

const header = document.getElementById("site-header");
if (header) {
  header.innerHTML = `
    <header class="soft sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="index.html" class="flex items-center gap-3">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">E</span>
          <span>
            <span class="block text-sm font-extrabold tracking-tight text-slate-900">Commerce ERP</span>
            <span class="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Page documentation</span>
          </span>
        </a>
        <div class="hidden items-center gap-2 text-[11px] font-semibold text-slate-500 sm:flex">
          <span class="pill rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">Implemented pages</span>
          <span class="pill rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">Updated 02 Dec 2026</span>
        </div>
      </div>
      <div id="site-mobile-nav" class="border-t border-slate-100 px-4 py-2 lg:hidden"></div>
    </header>
  `;
}

const sidebar = document.getElementById("site-sidebar");
if (sidebar) {
  sidebar.innerHTML = `
    <nav class="soft sticky top-24 space-y-1 rounded-2xl border border-slate-200 bg-white p-3 text-[12px] font-medium">
      <p class="mb-2 px-2 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">Documentation</p>
      ${pages
        .map(
          (page) => `
            <a href="${page.href}" class="nav-link block rounded-lg px-3 py-2 ${
              page.id === current
                ? "is-active"
                : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
            }">${page.label}</a>
          `,
        )
        .join("")}
    </nav>
  `;
}

const mobile = document.getElementById("site-mobile-nav");
if (mobile) {
  mobile.innerHTML = `
    <div class="flex gap-1.5 overflow-x-auto pb-1">
      ${pages
        .map(
          (page) => `
            <a href="${page.href}" class="nav-link shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
              page.id === current
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50"
            }">${page.label}</a>
          `,
        )
        .join("")}
    </div>
  `;
}