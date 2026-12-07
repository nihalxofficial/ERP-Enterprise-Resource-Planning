(() => {
  const docs = window.ERP_DOCS;
  const pageMap = docs.pages;
  const nav = docs.nav;
  const navIndex = new Map();
  const flat = [];

  const parentOf = new Map();
  nav.forEach((group) => {
    group.items.forEach((item) => {
      if (item.children) {
        item.children.forEach((child) => {
          navIndex.set(child.id, { ...child, group: group.label, parent: item.title });
          parentOf.set(child.id, item.title);
          flat.push(child.id);
        });
      } else {
        navIndex.set(item.id, { ...item, group: group.label });
        flat.push(item.id);
      }
    });
  });

  const icons = {
    overview: '<svg viewBox="0 0 24 24"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24"><path d="M3 13h8V3H3zM13 21h8V11h-8zM13 3v6h8V3zM3 21h8v-6H3z"/></svg>',
    orders: '<svg viewBox="0 0 24 24"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>',
    products: '<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>',
    customers: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    courier: '<svg viewBox="0 0 24 24"><path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    accounts: '<svg viewBox="0 0 24 24"><path d="M3 7h18v12H3zM3 10h18M16 15h2"/></svg>',
    reports: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/></svg>',
    employees: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M16 11h6"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-3v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4v-3h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h3v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v3h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
    auth: '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/></svg>',
    manual: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
  };

  const iconFor = (id) => {
    if (id === "auth") return icons.auth;
    if (id.startsWith("order")) return icons.orders;
    if (id.startsWith("products") || id === "product-add" || id === "product-history" || id === "categories" || id === "category-add" || id === "return-restock") return icons.products;
    if (id.startsWith("customers") || id === "customer-detail") return icons.customers;
    if (id.startsWith("courier") || id === "tracking" || id === "returns" || id === "pickups" || id === "manage-resend" || id === "reminders" || id === "scan") return icons.courier;
    if (id === "accounts" || id === "revenue" || id === "profit" || id === "settlements" || id === "expenses") return icons.accounts;
    if (id === "reports") return icons.reports;
    if (id === "employees" || id === "attendance" || id === "tasks") return icons.employees;
    if (id === "settings" || id === "permissions" || id === "activity" || id === "stores" || id === "backup") return icons.settings;
    if (id === "dashboard") return icons.dashboard;
    return icons.manual;
  };

  const sidebar = document.getElementById("sidebar-nav");
  const content = document.getElementById("doc-content");
  const breadcrumbs = document.getElementById("breadcrumbs");
  const toc = document.getElementById("toc");
  const pageNav = document.getElementById("page-nav");
  const backTop = document.getElementById("back-top");
  const overlay = document.getElementById("search-overlay");
  const modalInput = document.getElementById("search-modal-input");
  const modalResults = document.getElementById("search-results");
  const searchInput = document.getElementById("doc-search");
  const sidebarEl = document.getElementById("sidebar");
  const scrim = document.getElementById("sidebar-scrim");
  let activeRoute = "";

  const slug = (value) =>
    value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const route = () => (location.hash.replace(/^#\/?/, "") || "overview");

  const isPage = (id) => Boolean(pageMap[id]);

  const renderSidebar = (current) => {
    const active = navIndex.get(current);
    sidebar.innerHTML = nav
      .map((group) => {
        const items = group.items
          .map((item) => {
            if (!item.children) {
              return `<div class="nav-item"><a class="nav-link ${item.id === current ? "active" : ""}" href="#/${item.id}" data-nav-link><span class="nav-icon">${iconFor(item.id)}</span><span class="nav-label">${item.title}</span></a></div>`;
            }
            const open = item.children.some((child) => child.id === current);
            return `<div class="nav-item nav-group ${open ? "nav-group-open" : ""}">
              <button type="button" class="nav-toggle ${open ? "active" : ""}" aria-expanded="${open}">
                <span class="nav-icon">${iconFor(item.children[0].id)}</span>
                <span class="nav-label">${item.title}</span>
                <span class="nav-chevron"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></span>
              </button>
              <div class="nav-children">
                ${item.children.map((child) => `<a class="nav-child ${child.id === current ? "active" : ""}" href="#/${child.id}" data-nav-link>${child.title}</a>`).join("")}
              </div>
            </div>`;
          })
          .join("");
        return `<div class="nav-group"><p class="nav-group-label">${group.label}</p>${items}</div>`;
      })
      .join("");

    sidebar.querySelectorAll(".nav-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const parent = button.closest(".nav-group");
        parent.classList.toggle("nav-group-open");
        button.setAttribute("aria-expanded", String(parent.classList.contains("nav-group-open")));
      });
    });
  };

  const renderPage = () => {
    const id = route();
    const data = pageMap[id] || pageMap.overview;
    if (!isPage(id)) history.replaceState(null, "", "#/overview");
    activeRoute = isPage(id) ? id : "overview";
    const meta = navIndex.get(activeRoute) || {};
    document.title = `${data.title} — Commerce ERP Documentation`;

    renderSidebar(activeRoute);
    const parent = parentOf.get(activeRoute);
    breadcrumbs.innerHTML = [
      `<a href="#/overview" data-nav-link>Docs</a>`,
      meta.group ? `<span class="breadcrumb-sep">/</span><span>${meta.group}</span>` : "",
      parent ? `<span class="breadcrumb-sep">/</span><a href="#/${activeRoute}">${parent}</a>` : "",
      `<span class="breadcrumb-sep">/</span><span class="breadcrumb-current">${data.title}</span>`,
    ].join("");

    content.innerHTML = `
      <header class="doc-hero">
        <div class="doc-eyebrow">
          <span class="pill brand">${data.badge}</span>
          <span class="pill">Documentation</span>
          <span class="pill">Current build</span>
        </div>
        <h1>${data.title}</h1>
        <p>${data.subtitle}</p>
      </header>
      ${data.sections.map((section) => `<section class="doc-section" id="${slug(section.title)}">${section.html.replace(/<h2>/g, "<h2>")}</section>`).join("")}
    `;

    // Render section headings from content titles. Content itself may start with paragraphs.
    content.querySelectorAll(".doc-section").forEach((section, index) => {
      if (!section.querySelector("h2")) {
        section.insertAdjacentHTML("afterbegin", `<h2>${data.sections[index].title}</h2>`);
      }
    });

    toc.innerHTML = data.sections
      .map((section) => `<a class="toc-link" href="#/${activeRoute}?section=${slug(section.title)}" data-toc="${slug(section.title)}">${section.title}</a>`)
      .join("");

    const index = flat.indexOf(activeRoute);
    const previous = index > 0 ? pageMap[flat[index - 1]] : null;
    const next = index >= 0 && index < flat.length - 1 ? pageMap[flat[index + 1]] : null;
    pageNav.innerHTML = `
      ${previous ? `<a class="page-nav-link" href="#/${flat[index - 1]}" data-nav-link><span class="page-nav-label">Previous</span><span class="page-nav-title">${previous.title}</span></a>` : "<span></span>"}
      ${next ? `<a class="page-nav-link next" href="#/${flat[index + 1]}" data-nav-link><span class="page-nav-label">Next</span><span class="page-nav-title">${next.title}</span></a>` : ""}
    `;

    // FAQ accordion with animated open/close
    content.querySelectorAll(".faq-item").forEach((item) => {
      const question = item.querySelector(".faq-question");
      const answer = item.querySelector(".faq-answer");
      if (!question || !answer) return;
      question.setAttribute("aria-expanded", "false");
      question.addEventListener("click", () => {
        const open = item.classList.toggle("open");
        question.setAttribute("aria-expanded", String(open));
        answer.style.maxHeight = open ? `${answer.scrollHeight}px` : "0px";
      });
    });

    // Copy buttons for code blocks
    content.querySelectorAll("pre").forEach((pre) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "copy-code";
      button.textContent = "Copy";
      button.addEventListener("click", async () => {
        await navigator.clipboard.writeText(pre.innerText);
        button.textContent = "Copied";
        setTimeout(() => (button.textContent = "Copy"), 1200);
      });
      pre.appendChild(button);
    });

    // TOC click scroll without hash route loss
    toc.querySelectorAll("[data-toc]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const target = document.getElementById(link.dataset.toc);
        if (target) {
          history.replaceState(null, "", `#/${activeRoute}`);
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    content.classList.remove("page-enter");
    void content.offsetWidth;
    content.classList.add("page-enter");

    window.scrollTo({ top: 0, behavior: "auto" });
    sidebarEl.classList.remove("open");
    scrim.classList.remove("open");
    closeSearch();
  };

  const search = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) {
      modalResults.innerHTML = `<div class="search-empty">Type to search pages, features and workflows.</div>`;
      return;
    }

    const results = Object.entries(pageMap)
      .map(([id, data]) => {
        const haystack = `${data.title} ${data.subtitle} ${data.sections.map((s) => `${s.title} ${s.html.replace(/<[^>]+>/g, " ")}`).join(" ")}`.toLowerCase();
        const score = data.title.toLowerCase().includes(q) ? 3 : data.subtitle.toLowerCase().includes(q) ? 2 : haystack.includes(q) ? 1 : 0;
        return { id, data, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    modalResults.innerHTML = results.length
      ? results.map(({ id, data }) => `<a class="search-result" href="#/${id}" data-nav-link><strong>${data.title}</strong><span>${data.subtitle}</span></a>`).join("")
      : `<div class="search-empty">No documentation matched “${query}”.</div>`;
  };

  const openSearch = () => {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    modalInput.value = "";
    search("");
    setTimeout(() => modalInput.focus(), 30);
  };

  const closeSearch = () => {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-nav-link]");
    if (!link) return;
    closeSearch();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      event.preventDefault();
      openSearch();
    }
    if (event.key === "Escape") closeSearch();
  });

  modalInput.addEventListener("input", () => search(modalInput.value));
  searchInput.addEventListener("input", () => search(searchInput.value));
  searchInput.addEventListener("focus", openSearch);
  document.getElementById("top-search").addEventListener("click", openSearch);
  document.getElementById("search-close").addEventListener("click", closeSearch);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeSearch();
  });

  document.getElementById("mobile-menu").addEventListener("click", () => {
    sidebarEl.classList.add("open");
    scrim.classList.add("open");
  });
  scrim.addEventListener("click", () => {
    sidebarEl.classList.remove("open");
    scrim.classList.remove("open");
  });

  const themeButton = document.getElementById("theme-toggle");
  const storedTheme = localStorage.getItem("erp-docs-theme");
  if (storedTheme === "dark") document.documentElement.dataset.theme = "dark";
  themeButton.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    document.documentElement.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("erp-docs-theme", dark ? "light" : "dark");
  });

  document.getElementById("print-docs").addEventListener("click", () => window.print());

  window.addEventListener(
    "scroll",
    () => {
      backTop.classList.toggle("visible", window.scrollY > 500);
      const sections = Array.from(document.querySelectorAll(".doc-section"));
      let current = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 120) current = section.id;
      }
      toc.querySelectorAll("[data-toc]").forEach((link) => {
        link.classList.toggle("active", link.dataset.toc === current);
      });
    },
    { passive: true },
  );

  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("hashchange", renderPage);
  renderPage();
})();
