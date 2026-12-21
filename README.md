# Commerce ERP — Frontend

Operations dashboard for orders, ERP stock, courier, accounts, customers,
employees, and settings. Built with **Next.js 16 (App Router)**, **React**,
**TypeScript**, **HeroUI v3**, and **Tailwind CSS**.

## Contents

| Topic | Link |
|---|---|
| Quick start | [Quick start](#quick-start) |
| Environment variables | [Environment variables](#environment-variables) |
| Features | [Features](#features) |
| Repeat purchase confirmation | [Repeat purchase confirmation](#repeat-purchase-confirmation) |
| Roles | [Roles](#roles) |
| Architecture | [Architecture](#architecture) |
| Deployment | [Deployment](#deployment) |
| Mobile app | [Mobile app](#mobile-app) |

## Quick start

Requirements: Node.js `22.x`, a running backend, and PostgreSQL for auth.

```bash
npm install
# create .env.local (see below)
npm run dev
```

Checks and production build:

```bash
npx tsc --noEmit
npx next build --webpack
```

Other scripts: `npm run build`, `npm start`, `npm run lint`,
`npm run prisma:generate`, `npm run test:duplicate`.

## Environment variables

Create `.env.local`:

| Name | Required | Note |
|---|---|---|
| `ERP_SERVER_URL` | Yes | Backend origin, e.g. `https://api.example.com` |
| `BETTER_AUTH_URL` | Yes | Frontend origin, e.g. `https://app.example.com` |
| `BETTER_AUTH_SECRET` | Yes | Stable auth secret |
| `DATABASE_URL` | Yes | PostgreSQL URL for Better Auth |
| `CRON_SECRET` | Optional | Must match the backend secret |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional | Password-reset email |
| `TZ` | Optional | `Asia/Dhaka` |

Never commit `.env.local`. All WooCommerce and SteadFast calls go through the
backend; the frontend does not call external APIs directly.

## Features

- **Dashboard:** store/courier metrics, order overview, stock health, recent
  activity, SteadFast overview, reminders.
- **Orders:** searchable ledger, detail page, status updates, notes, timeline,
  assignments, refunds, bulk status, courier booking with repeat-purchase
  confirmation, and tracking shortcut.
- **Products & ERP stock:** WooCommerce catalog is read-only in ERP. Cost and
  stock live in `ErpProductMeta` (default stock `10`); manual single/bulk stock
  in-out, order-status deduction/restock, and return-scan restock update ERP
  stock only.
- **Customers:** profiles, repeat/cancellation segmentation, notes, and
  courier/fraud risk score.
- **Courier:** booking (single/bulk) with repeat-purchase confirmation,
  tracking timeline, returns, pickups, resend, reminders, barcode scan, and
  printable labels.
- **Accounts & Reports:** payout-based cash profit, revenue/COGS, expenses,
  settlements, payouts, CSV exports.
- **Employees & Settings:** attendance, tasks, stores/Woo/SteadFast config,
  backups, per-user permissions, activity log, and password management.
- **Backups:** encrypted snapshots, download/restore, and daily/weekly schedule
  at a fixed local time (default `00:00` `Asia/Dhaka`).

## Repeat purchase confirmation

Before an order is sent to the courier from Order Edit (`Send to Courier`),
Orders (`Book Selected`), Courier Add Booking (prefilled single parcel and
bulk unbooked orders) or Courier Manage (`Resend parcel`), the frontend checks
whether the **same customer** already ordered any of the **same products**
more than once in the **last 3 days** (including the current order).

- Customer identity matches by normalized Bangladesh phone, then email, then
  name; non-purchase statuses (`cancelled`, `failed`, `refunded`, `trash`) are
  ignored.
- Duplicate matching uses the existing `GET /api/orders` search/detail APIs via
  Server Actions; no backend route, table, or business logic changed.
- When a repeat is found, an alert dialog lists each repeated product with its
  order count, shows previous matching order numbers, and shows a tappable
  `tel:` customer phone link for calling before booking. Choose **Confirm
  booking** to continue or **Cancel** to keep the order unbooked.
- **Bulk booking keeps the existing flow:** orders that do not need
  confirmation go through the normal bulk endpoint; per-order failures/skips
  behave as before. Orders needing confirmation are asked one by one; confirmed
  orders are booked individually and cancelled ones are marked in the per-order
  error list. If the duplicate pre-check itself fails, booking proceeds exactly
  as before.
- Matching logic lives in `src/lib/duplicate-purchase.ts`, the server action in
  `src/lib/action/courier-duplicates.ts`, and the dialog in
  `src/components/courier/DuplicatePurchaseDialog.tsx`. Unit tests:
  `tests/duplicate-purchase.test.mjs`.

## Roles

| Role | Dashboard | Access |
|---|---|---|
| `admin` | Full | Full access, including Employees, Stores, Backup, Permissions |
| `employee` | Allowed | Per-user permission checklist; limited by default |
| `user` | Blocked | Redirected to Unauthorized |

## Architecture

- **Server pages** (`page.tsx`) handle auth, URL params, data fetching, and
  pass prepared props to client components.
- **Client views** (`*View.tsx`) render UI, manage interaction state, and call
  Server Actions from `src/lib/action`.
- `src/lib/api` is read-only data fetching; `src/lib/action` holds all
  create/update/delete mutations.
- Search, filter, sort, and pagination for database tables run in the backend.
- UI conventions: custom `Button`, semantic tables, HeroUI v3 controls, and
  flat enterprise styling (see `AGENTS.md`).

## Deployment

- **cPanel / LiteSpeed:** follow [docs/cpanel-deploy.md](./docs/cpanel-deploy.md).
  Build locally with `npx next build --webpack`, upload `.next`, stop the app,
  replace `.next`, start the app.
- **Vercel:** supported, but the frontend needs a publicly reachable PostgreSQL
  URL and public backend URL.
- **Full documentation:** [docs/documentation/index.html](./docs/documentation/index.html).

## Mobile app

The Expo React Native companion app lives in the sibling folder
`erp-app/` (see `erp-app/README.md`). It reuses the existing APIs and
permission rules; the backend has no mobile-specific routes or tables.

To let the mobile app authenticate, `src/lib/auth.ts` registers the
`@better-auth/expo` plugin and trusts the app scheme:

```ts
trustedOrigins: ["erpapp://"],
plugins: [jwt(), expo()],
```

Redeploy this frontend after changing auth so the mobile login works.
