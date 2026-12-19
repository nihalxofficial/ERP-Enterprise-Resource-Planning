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
- **Order Management:** Searchable and filterable order ledger, a dedicated order detail page (order total, COD amount, refunds, payment/paid state, SteadFast courier data, line-item SKUs/sizes/prices, WooCommerce notes, timeline and activity), billing-primary address editing (shipping fallback), customer/status editing, internal & customer-facing order notes, bulk status updates, automated courier dispatch triggers, and a **Track** shortcut for booked orders.
- **Products & ERP Stock:** WooCommerce catalog is **read-only** in ERP (products/categories/variations are added and edited in WooCommerce). Product cost and stock live in the ERP `ErpProductMeta` table (default stock 10), not WooCommerce. Manual stock **in/out** (single and bulk, permission `products.stock`), order-status stock deduction/restock, return-scan restock, and low-stock indicators use ERP stock only. The Product History page was removed; `StockLog` remains an internal audit log.
- **Customer Directory:** Aggregated buyer profiles with repeat-buyer and cancellation segmentation, order timelines, internal customer notes, and courier delivery/cancellation risk insights.
- **Courier Operations:** Parcel booking (single & bulk, COD capped server-side to the unpaid balance, product+size sent as `item_description`), live parcel tracking with a colored step-by-step timeline, courier detail modal (product, size, COD, latest/webhook status), return and pickup request management (pickup uses the DB pickup address ID), order edit & resend under a per-order lock, delivery reminders, barcode scan-to-receive feeding ERP stock restock, and 3×3 in product name/size labels with the store name footer.
- **Accounts & Reports:** Payout-based cash net profit (SteadFast net payouts + gross wallet receipts — refunds once — delivered product cost — other expenses). Product revenue, gross profit, monthly figures and top products/customers net WooCommerce refunds (line-item allocation, else proportional). Settlements show a range-total **Payouts Received** from `PayoutSync` while the payout table stays paginated, with payout detail per payment. Missing product cost is flagged so net profit is never silently overstated. Revenue/COGS analysis, expense ledger, and operational reports with full CSV export.
- **Team & Operations:** Employee directory, attendance check-in/check-out tracking, and task assignment workflows.
- **Administration & Settings:**
  - **Platform Integrations:** Configure store & courier platform credentials with masked secret inputs, show/hide toggles, live connection ping tests, and connect/disconnect controls.
  - **Backup & Restore:** Create encrypted database snapshots, configure daily/weekly automatic backup schedules with a fixed local run time (default `00:00` midnight, `Asia/Dhaka`) and retention limits, download password-verified encrypted backups, and restore snapshots safely.
  - **Permissions:** per-user permission checklist (16 keys, including `products.stock` for manual/bulk stock in-out) with admin always full access, store access checkboxes, and role-gated admin pages.
  - **Activity Log:** Searchable audit trail recording operational and administrative mutations.
  - **Password Management:** Self-service password update page for signed-in admins and employees, validating password strength and automatically revoking other active sessions.

---

## 3. Navigation & Workspace UX

- **Global Dashboard Page Search:** Top-bar quick search (`Ctrl+K` / `Cmd+K`) with keyboard navigation (`↑`, `↓`, `Enter`, `Esc`) to jump directly to any dashboard page or subpage. Results are automatically filtered by the signed-in user's permissions.
- **Collapsible Sidebar & Subnavigation:** Responsive desktop sidebar and mobile drawer with active-route highlighting and permission-filtered sublinks.
- **Clear Session Controls:** High-visibility red Sign-Out action in the top navigation bar and quick account link to password settings.
- **Consistent Feedback & States:** Unified loading skeletons, explicit toast notifications on mutations, empty-state messaging, and `N/A` fallbacks when external metrics are unavailable.

### Product & ERP Stock Flow

- **Catalog source:** products, categories, attributes, variations, images and prices come from WooCommerce and are **view-only** in ERP. Product add/edit/delete, variation and category management routes/buttons are removed.
- **ERP stock:** `ErpProductMeta` stores `cost` and `stock` per store + product ID (`stock` defaults to 10). WooCommerce product/variation stock is never read, shown, or updated by ERP.
- **Manual stock:** Products list and Product Detail have **Stock in / out** (single) and the Products list has **Bulk stock in / out** with row selection. Gated by the `products.stock` (Manage Stock) permission.
- **Automatic stock:** WooCommerce order status webhooks deduct stock for normal statuses and restock for `cancelled`/`failed`/`trash`; return/barcode-scan restock increments ERP stock. Duplicate deduct/restock is prevented with `StockLog` checks.
- **Dashboard/reports/accounts/backups** read the same ERP stock/cost table. The Product History UI was removed; `StockLog` remains for internal audit and backup.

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
- **Frontend:** cPanel/LiteSpeed production deployment is documented in [docs/cpanel-deploy.md](./docs/cpanel-deploy.md). Build locally with `npx next build --webpack`, upload `.next`, stop/start the app, and delete the old `.next` first.
- **Vercel:** supported, but the frontend Better Auth Prisma client needs a publicly reachable PostgreSQL URL (cPanel `localhost` DB is not reachable), and the backend API URL must be public.
- **Documentation:** Detailed module-by-module documentation is available in [docs/documentation/index.html](./docs/documentation/index.html).

## Current behavior (2026-12-13)

- **Suspended accounts:** a non-active account sees an “Account suspended — contact administrator” screen in place of the dashboard; Express rejects non-active JWT users.
- **Employee accounts:** admins can delete a non-admin account from Employees after a confirmation dialog (Better Auth sessions/credentials + app rows). Settings → Information lets every employee update name/phone/department/designation while email, status/role and employee code stay read-only.
- **Shop CSV:** Inventory and Categories export all rows matching the current search/filter/sort; `Product History` and its CSV export were removed. Data tables default to 20 rows (notification panel remains 5).
- **CSV export:** every data table exports all rows matching the current search/filter/sort/date range (not only the visible page): Orders, Customers, Employees, Tasks (with totals), Expenses (with totals), Products/Categories, Courier Bookings/Pending/Returns/Scan/Reminders, Activity log, Accounts Overview/Settlements, Attendance and Reports. Except the notification panel (5), tables default to 20 rows.
- **Dashboard access:** open to admin and employee; `viewDashboard` is no longer a permission or route gate. Admin is always fully authorized and the Permissions page locks all admin checkboxes on (no saving a reduced admin). Employees keep their saved per-user checklist, and admin-only pages stay role-gated.
- **General settings (admin):** ERP name, slogan, phone, email, address, copyright and description are stored in the frontend Prisma `Setting` table and used by the sidebar, navbar, loading screen, landing page and page metadata. Reads are cached under the `app-settings` tag and refreshed by `updateTag` after saving.
- **Print labels:** Courier page **Print Labels** prints every parcel matching the selected state filter (all pages, or only selected rows when a selection is active) as one **3×3 inch** square label per PDF page: store name/slogan/contact (no `steadfast.com.bd`), **product name**, invoice/SF-ID/tracking/order, **size**, recipient name/phone/address, note and COD box. Status is not printed; the footer uses the ERP name from General Settings (`src/lib/courier-labels.ts`).
- **SteadFast pending:** SteadFast has no pending parcel state; a pending parcel is a `delivery_processing` row with `delivery_status: pending`. Orders has a **Courier Pending** chip (live pending invoices mapped through local bookings to Woo order ids) and `/courier/pending` lists the same parcels with a Pending option in the state filter. Parcels booked directly in SteadFast without an ERP claim cannot be mapped to an order and are omitted from the chip.
- **Per-user permissions** (`UserPermission`); roles no longer grant permissions. Removed `employees.view`, `employees.manage`, `settings.view`. Employees can view the Employees list (admin does CRUD), use Settings -> Password only, and see their own Tasks/Attendance. Admins manage stores, backups, activity log and user permissions.
- **Multi-store:** every page uses the selected Woo store (cookie -> `x-woo-store` -> request context). No fallback: an employee without store access sees a "No store access" screen and no store data.
- **One shared SteadFast account** for all Woo stores: payouts, balance, COD-in-transit and dashboard/report courier stats are "All stores"; employees see only their permitted store's claims. **No store-prefixed invoice** is generated any more — `CourierBooking.invoice` is non-unique and `bookingUid` is the unique ID; invoice/consignment/orderId lookups are store-scoped. SteadFast API key/secret, **webhook token** and **pickup address ID** are stored in DB (`SteadFastStore`, encrypted where sensitive) and configured in Settings → Stores; the first usable SteadFast row is used. Webhook status updates, tracking and notifications are scoped to the booking's store.
- **Accounts:** per-store revenue, COGS, expenses and costs. Net Profit = delivered revenue (net refunds) - delivered cost - other expenses, excluding shared SteadFast payouts/courier fees. Refunds are recorded only via Expenses; the order refund endpoint and the "refunded" status option were removed. If a WooCommerce order/product page fails to load, or the 1000-order cap is hit, Accounts/Dashboard show a warning that profit may be understated instead of silently using partial data.
- **Order timeline** (`OrderTimeline`) and **order/customer assignments** (single/bulk, replace-on-reassign, pending/done, store-permission-aware employee picker).
- **Scan:** keyboard-wedge + camera; one scan per consignment (unique dedupe key); restocks exact product/variation quantities; duplicate scan blocked; manual restock page removed; scan history merges legacy received logs.
- **Permissions:** the Permissions page shows a description per key. `products.edit` covers product/variation/category edit/delete (UI removed; catalog is view-only); **`products.stock`** (Manage Stock) covers single and bulk ERP stock in/out; return restock follows `courier.scan` (barcode scan). `accounts.edit` covers expense add/delete. One `courier.book` key covers Courier Add Booking and Orders Book Selected; `courier.resend`, `courier.scan` and `courier.pickup` are separate. Employees/Attendance/Tasks and General/Permissions/Stores/Backup are role/open pages, not assignable. Gated server pages redirect; action buttons hide without permission; blocked API calls show an error toast.
- **Notifications:** bell; store-scoped notifications from Woo/SteadFast webhooks, order assignment, booking failures and new SteadFast payouts (deduped). Woo `order.updated` events caused by metadata writes no longer notify: a status notification is created only when the Woo order status actually changes (`OrderStatusSnapshot`). **Unread badge polls every 5 seconds**; the panel and unread badge cover only the last 7 days, showing 5 at a time and loading older pages on scroll or the “Load older notifications” button. Clicking a notification from another store auto-switches the active store before navigating.
- **Order tracking:** booked orders show a Truck shortcut that opens `/courier/tracking?mode=cid&q=CID`; the tracking page auto-loads the result and renders the SteadFast invoice timeline as colored connected steps with timestamps. CID/tracking lookups also fetch the invoice timeline when SteadFast returns the invoice.
- **Customer detail:** courier/fraud score moved from the top bar into a dedicated `CourierFraudScore` component (delivery reliability, cancellation risk, reports, risk chip); the **Assign employee** action sits in the page header.
- **Products / stock:** catalog is read-only from Woo; ERP stock/cost lives in `ErpProductMeta` (default stock 10). Manual single/bulk stock in-out, order status auto deduct/restock, and return/scan restock all update ERP stock, never Woo. Product History page was removed (`StockLog` remains internal). `ProductCost` was renamed to `ErpProductMeta`.
- **Backups** snapshot every app table (stores, permissions/roles, settings, expenses/categories, **`ErpProductMeta`**, reminders, order notes/activity/timeline/assignments, stock, customer notes/assignments, courier bookings, received logs, scans, attendance, tasks, users, accounts, payouts, activity, notifications, `OrderStatusSnapshot`). Restore requires all app tables (old snapshots with `productCosts` still restore for compatibility), clears sessions (everyone logs out), and restores the rest; auth-only tables (`Session`, `Verification`, `Jwks`) are excluded.
- **Sync:** internal reconcile poller (`RECONCILE_INTERVAL_MINUTES`) plus a Vercel daily cron route.








