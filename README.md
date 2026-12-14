# Commerce ERP — Frontend

A modern e-commerce operations and courier management ERP web application built with **Next.js 16 (App Router)**, **React**, **TypeScript**, and **HeroUI v3**.

## Table of Contents

| Section | Description |
| :--- | :--- |
| [1. Overview](#1-overview) | Purpose and high-level summary of the application |
| [2. Core Features & Functionality](#2-core-features--functionality) | Operational modules available to admins and staff |
| [3. Navigation & Workspace UX](#3-navigation--workspace-ux) | Quick search, responsive layout, and user feedback |
| [4. Architecture & Page Pattern](#4-architecture--page-pattern) | Server/Client separation and data flow |
| [5. Security, Roles & Access Control](#5-security-roles--access-control) | Authentication, role matrix, and password security |
| [6. Tech Stack](#6-tech-stack) | Frameworks, UI libraries, and tooling |
| [7. Deployment & Environments](#7-deployment--environments) | Running locally and deploying to production |

---

## 1. Overview

Commerce ERP provides a unified operations workspace for managing e-commerce orders, product inventory, customer profiles, courier dispatches, financial profit/loss, staff operations, and system administration.

The frontend acts strictly as a presentation and interaction layer: all data aggregation, external platform communication, and database persistence are delegated to the companion backend service (`erp-server`).

---

## 2. Core Features & Functionality

- **Executive Dashboard:** Real-time store and courier overview metrics, order overview, stock health indicators, recent order activity, SteadFast overview/parcel states, and today's due reminders with flexible date-range filtering.
- **Order Management:** Searchable and filterable order ledger, a dedicated order detail page (order total, COD amount, refunds, payment/paid state, SteadFast courier data, line-item SKUs/prices, notes and activity), customer/status editing, internal & customer-facing order notes, bulk status updates, and automated courier dispatch triggers.
- **Products & Inventory:** Catalog management for simple and variable products (dynamic attributes, batch variation creation, per-variation pricing/stock/SKU/images), category management, bulk stock & status operations, complete stock movement audit history, and return-to-stock restocking.
- **Customer Directory:** Aggregated buyer profiles with repeat-buyer and cancellation segmentation, order timelines, internal customer notes, and courier delivery/cancellation risk insights.
- **Courier Operations:** Parcel booking (single & bulk, COD capped server-side to the unpaid balance), live parcel tracking, return and pickup request management, order edit & resend under a per-order lock (a still-active previous parcel prompts a confirmation override instead of a hard block), delivery reminders, and barcode scan-to-receive that feeds Return Restock whatever the Woo status.
- **Accounts & Reports:** Payout-based cash net profit (SteadFast net payouts + gross wallet receipts — refunds once — delivered product cost — other expenses). Product revenue, gross profit, monthly figures and top products/customers net WooCommerce refunds (line-item allocation, else proportional). Settlements show a range-total **Payouts Received** from `PayoutSync` while the payout table stays paginated, with payout detail per payment. Missing product cost is flagged so net profit is never silently overstated. Revenue/COGS analysis, expense ledger, and operational reports with full CSV export.
- **Team & Operations:** Employee directory, attendance check-in/check-out tracking, and task assignment workflows.
- **Administration & Settings:**
  - **Platform Integrations:** Configure store & courier platform credentials with masked secret inputs, show/hide toggles, live connection ping tests, and connect/disconnect controls.
  - **Backup & Restore:** Create encrypted database snapshots, configure daily/weekly automatic backup schedules with retention limits, download password-verified encrypted backups, and restore snapshots safely.
  - **Permissions:** per-user permission checklist (15 keys) with admin always full access, store access checkboxes, and role-gated admin pages.
  - **Activity Log:** Searchable audit trail recording operational and administrative mutations.
  - **Password Management:** Self-service password update page for signed-in admins and employees, validating password strength and automatically revoking other active sessions.

---

## 3. Navigation & Workspace UX

- **Global Dashboard Page Search:** Top-bar quick search (`Ctrl+K` / `Cmd+K`) with keyboard navigation (`↑`, `↓`, `Enter`, `Esc`) to jump directly to any dashboard page or subpage. Results are automatically filtered by the signed-in user's permissions.
- **Collapsible Sidebar & Subnavigation:** Responsive desktop sidebar and mobile drawer with active-route highlighting and permission-filtered sublinks.
- **Clear Session Controls:** High-visibility red Sign-Out action in the top navigation bar and quick account link to password settings.
- **Consistent Feedback & States:** Unified loading skeletons, explicit toast notifications on mutations, empty-state messaging, and `N/A` fallbacks when external metrics are unavailable.

### Product Management Flow (Simple vs. Variable)

1. **Simple Product (`/products/new` → Type: `Simple product`):**
   - Configure name, optional SKU, status, categories, main image (WordPress Media upload using the selected store's WordPress credentials in Settings -> Stores, or URL), ERP cost, regular/sale price, stock management (`Stock quantity`, `Low stock threshold`), and description.
   - Managed from `/products` (Edit dialog / Bulk stock & status) or `/products/[id]` (Edit product & Stock In/Out adjustments).
2. **Variable Product (`/products/new` → Type: `Variable product`):**
   - **Parent Setup:** Enter name, optional parent SKU, status, categories, main image, ERP cost, and description (pricing and stock are managed per variation, not on the parent).
   - **Attributes & Options:** Add, rename, or remove attributes (e.g. `Size`, `Color`, `Weight`) with comma-separated options to generate variation combinations.
   - **Per-Variation Overrides:** Set default variation pricing/stock, then customize individual variation `SKU` (unique, optional), `Regular price`, `Sale price`, `Stock`, and click **Image** to upload/assign a variation image in a modal.
   - **Where to Manage Afterward (`/products/[id]`):**
     - **Edit Product:** Update parent details or add/edit product **Attributes** (or convert `variable` → `simple`).
     - **Variations Table:** Add new variations (with clickable attribute option chips), edit per-variation price/SKU/status/stock/image, delete variations, or adjust stock per variation (**In** / **Out**).

---

## 4. Architecture & Page Pattern

The frontend follows a clean **Server Component → Client Component** pattern:

- **Server Pages (`page.tsx`):** Validate authentication and role permissions, normalize URL search parameters, fetch prepared data through read-only helpers, and pass props to client views.
- **Client Components (`*View.tsx`):** Render the enterprise UI, manage interactive state, update URL search parameters for server-side filtering/sorting/pagination, and invoke Next.js Server Actions for mutations.
- **Zero Direct External Calls:** Browser components and Next.js server helpers never communicate directly with third-party store or courier providers; all requests are routed through the central backend service.

---

## 5. Security, Roles & Access Control

- **Session & JWT Authentication:** Powered by Better Auth with secure session cookies, one-way hashed passwords, and short-lived JWT tokens verified by the backend.
- **Password Update Flow:** Authenticated users can update their own password using Better Auth's `changePassword` flow, which verifies the current password and signs out all other active sessions.
- **Forgot Password:** Login links to `/auth/forgot-password`; Better Auth sends a 60-minute reset link through SMTP, and `/auth/reset-password?token=…` sets the new password. Fill `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `SMTP_FROM` in the frontend server env.
- **Role Matrix:**

| Role | Dashboard Access | Operational Modules | Admin Settings & Deletes |
| :--- | :--- | :--- | :--- |
| **Admin** | Full | Full access | Full access (Permissions, Stores, Backup, Employees) |
| **Employee** | Allowed | Controlled by `RolePermission` matrix | Restricted by default |
| **User** | Blocked | Redirected to Unauthorized | None |

- **Zero Client-Side Secrets:** Store keys, courier secrets, database credentials, and encryption keys never enter client bundles or browser storage.

---

## 6. Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript
- **UI & Styling:** HeroUI v3, Tailwind CSS, Lucide Icons, Recharts, React Toastify
- **Authentication:** Better Auth + Prisma Client

---

## 7. Deployment & Environments

### Prerequisites
- Node.js `22.x` or later
- Running instance of the companion backend (`erp-server`)
- PostgreSQL database configured for authentication

### Local Development

```bash
# Install dependencies
npm install

# Configure environment variables in .env.local
# (Application URL, Auth secret, Database connection, and Backend URL)

# Start development server
npm run dev

# Typecheck & production build
npx tsc --noEmit
npm run build
```

### Hosting Compatibility
- **Frontend:** Ready for Vercel or any Node.js hosting platform.
- **Documentation:** Detailed module-by-module documentation is available in [docs/documentation/index.html](./docs/documentation/index.html).

## Current behavior (2026-12-13)

- **Suspended accounts:** a non-active account sees an “Account suspended — contact administrator” screen in place of the dashboard; Express rejects non-active JWT users.
- **Employee accounts:** admins can delete a non-admin account from Employees after a confirmation dialog (Better Auth sessions/credentials + app rows). Settings → Information lets every employee update name/phone/department/designation while email, status/role and employee code stay read-only.
- **Shop CSV:** Inventory, Categories and Product history export all rows matching the current search/filter/sort; data tables default to 20 rows (notification panel remains 5).
- **CSV export:** every data table exports all rows matching the current search/filter/sort/date range (not only the visible page): Orders, Customers, Employees, Tasks (with totals), Expenses (with totals), Products/Categories/History, Courier Bookings/Pending/Returns/Scan/Reminders, Activity log, Accounts Overview/Settlements, Attendance and Reports. Except the notification panel (5), tables default to 20 rows.
- **Dashboard access:** open to admin and employee; `viewDashboard` is no longer a permission or route gate. Admin is always fully authorized and the Permissions page locks all admin checkboxes on (no saving a reduced admin). Employees keep their saved per-user checklist, and admin-only pages stay role-gated.
- **General settings (admin):** ERP name, slogan, phone, email, address, copyright and description are stored in the frontend Prisma `Setting` table and used by the sidebar, navbar, loading screen, landing page and page metadata. Reads are cached under the `app-settings` tag and refreshed by `updateTag` after saving.
- **Print labels:** Courier page **Print Labels** prints every parcel matching the selected state filter (all pages, not only table rows) as one 100x150mm label per PDF page via the browser print dialog: store name/phone/address from Settings > General, Code 128 barcode + QR of the consignment, invoice, SF-ID, tracking, order, recipient name/phone/address, note and a large COD box (`src/lib/courier-labels.ts`).
- **SteadFast pending:** SteadFast has no pending parcel state; a pending parcel is a `delivery_processing` row with `delivery_status: pending`. Orders has a **Courier Pending** chip (live pending invoices mapped through local bookings to Woo order ids) and `/courier/pending` lists the same parcels with a Pending option in the state filter. Parcels booked directly in SteadFast without an ERP claim cannot be mapped to an order and are omitted from the chip.
- **Per-user permissions** (`UserPermission`); roles no longer grant permissions. Removed `employees.view`, `employees.manage`, `settings.view`. Employees can view the Employees list (admin does CRUD), use Settings -> Password only, and see their own Tasks/Attendance. Admins manage stores, backups, activity log and user permissions.
- **Multi-store:** every page uses the selected Woo store (cookie -> `x-woo-store` -> request context). No fallback: an employee without store access sees a "No store access" screen and no store data.
- **One shared SteadFast account** for all Woo stores: payouts, balance, COD-in-transit and dashboard/report courier stats are "All stores"; employees see only their permitted store's claims. New SteadFast invoices are store-prefixed (`S{storeId}-{orderNumber}`); old plain invoices still resolve. Scan restock failures show an error (retry on total failure, manual fix on partial). Active-parcel guard/resend are store-scoped.
- **Accounts:** per-store revenue, COGS, expenses and costs. Net Profit = delivered revenue (net refunds) - delivered cost - other expenses, excluding shared SteadFast payouts/courier fees. Refunds are recorded only via Expenses; the order refund endpoint and the "refunded" status option were removed. If a WooCommerce order/product page fails to load, or the 1000-order cap is hit, Accounts/Dashboard show a warning that profit may be understated instead of silently using partial data.
- **Order timeline** (`OrderTimeline`) and **order/customer assignments** (single/bulk, replace-on-reassign, pending/done, store-permission-aware employee picker).
- **Scan:** keyboard-wedge + camera; one scan per consignment (unique dedupe key); restocks exact product/variation quantities; duplicate scan blocked; manual restock page removed; scan history merges legacy received logs.
- **Permissions:** the Permissions page shows a description per key. `products.edit` covers product/variation/category add-edit-delete and stock; return restock follows `courier.scan` (barcode scan). `accounts.edit` covers expense add/delete. One `courier.book` key covers Courier Add Booking and Orders Book Selected; `courier.resend`, `courier.scan` and `courier.pickup` are separate. Employees/Attendance/Tasks and General/Permissions/Stores/Backup are role/open pages, not assignable. Gated server pages redirect; action buttons hide without permission; blocked API calls show an error toast.
- **Notifications:** bell; store-scoped notifications from Woo/SteadFast webhooks, order assignment, booking failures and new SteadFast payouts (deduped). Woo `order.updated` events caused by metadata writes no longer notify: a status notification is created only when the Woo order status actually changes (`OrderStatusSnapshot`). Badge polls ~25s; the panel and unread badge cover only the last 7 days, showing 5 at a time and loading older pages on scroll or the “Load older notifications” button.
- **Backups** snapshot every app table (stores, permissions/roles, settings, expenses/categories, costs, reminders, order notes/activity/timeline/assignments, stock, customer notes/assignments, courier bookings, received logs, scans, attendance, tasks, users, accounts, payouts, activity, notifications, `OrderStatusSnapshot`). Restore clears sessions (everyone logs out) and restores the rest; auth-only tables (`Session`, `Verification`, `Jwks`) are excluded.
- **Sync:** internal reconcile poller (`RECONCILE_INTERVAL_MINUTES`) plus a Vercel daily cron route.








