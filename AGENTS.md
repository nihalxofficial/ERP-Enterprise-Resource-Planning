<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI conventions — HeroUI v3

- Use `@heroui/react` v3 for filters, search fields, selects, pagination, modals, alert dialogs, checkboxes, and form fields.
- **Buttons:** use the custom `src/components/ui/Button.tsx` component. Do not use HeroUI `Button`.
- **Data tables:** use custom semantic `<table>` markup with the project's flat enterprise styling. Do not use HeroUI `Table`.
- **Pagination:** use the shared `src/components/ui/TablePagination.tsx` (built on HeroUI `Pagination`).
- Do not hand-roll controls that HeroUI already provides (native `<select>`, custom modal shells, `window.confirm`).
- **Date/time pickers:** use HeroUI v3 `DatePicker` + `Calendar` for dates and `TimeField` for times. Never use native `<input type="date">` or `type="datetime-local">`; convert selected `DateValue`/`TimeValue` values to the ISO strings the API expects.
- Read the installed component docs in `node_modules/@heroui/react/docs/components/` before using a component; the API differs from HeroUI v1/v2.
- Keep the flat enterprise visual style: white surfaces, slate borders, soft `shadow-sm`, indigo accents, no decorative animation.
- **Accessibility:** every HeroUI field (`TextField`, `Select`, `Checkbox`, `SearchField`, `Pagination`) must have a visible `<Label>` or an `aria-label`. Icon-only buttons need `aria-label`. Check the browser console for React Aria label warnings before committing UI changes.
- **Server data:** `src/lib/api` is read-only fetch/read helpers. All create/update/delete/bulk mutations and mutation logic live in `src/lib/action` as `"use server"` actions; client components call those actions directly. `/api/auth/[...all]` is the only Next.js API route.
- **Central API:** WooCommerce and SteadFast are only called by `erp-server`. Frontend `lib/api`/`lib/action` call that server through `ERP_SERVER_URL`; do not add direct Woo/SteadFast calls to the frontend.
- **Commits:** commit after every completed task/module (frontend and backend separately when both change).
- **Toasts:** Server Action mutations call `toast.success`/`toast.error` explicitly through `react-toastify`.

## Roles and access

- `user`: default signup role; no dashboard access.
- `employee`: dashboard access with operational permissions but no deletes by default.
- `admin`: full access, including Employees role management and Settings.
- Dashboard layout uses `requireAuth("admin", "employee")`; Employees uses `requireAuth("admin")`.
- Admins can move accounts between `user` and `employee`; admin accounts and self-role changes are locked.
- Express verifies the Better Auth JWT through JWKS with `jose-cjs`, applies `requireAuth` + `requireRole("admin", "employee")` to the main API routes, and every route must add `requirePermission("<permission>")` for its read/create/update/delete action.
- Permission checks read per-user `UserPermission` rows; new keys are backfilled from legacy role defaults, and admin always resolves every permission true. The reusable middleware lives in `erp-server/src/middlewares/auth.ts`. The Dashboard route is open to admin/employee (no `viewDashboard` permission); admins cannot be reduced from the Permissions page.
- Add/edit actions are consolidated as `manageOrder`, `manageProduct`, and `manageExpense`. Bulk actions use `bulkManage` / `bulkDelete`. View permissions (`viewOrders`, `viewProducts`, `viewCustomers`, `viewCourier`, `viewAccounts`, `viewReports`) default to true for admin and employee.

## Page pattern (use for every page, always)

- Each page has a **Server Component page** and a **Client Component**.
- Server page: read params/searchParams, call `lib/api` read helpers and `lib/action` mutation helpers where needed, do page-specific data preparation, then pass prepared data as props.
- Client Component: render UI and handle interactions only. Do not move data fetching, aggregation, or business calculation into it.
- **Table query state:** for every database-backed table, search, filtering, and sorting must run in the Express backend. The client component only writes that state into URL search params; the server page reads `searchParams`, normalizes them, and passes them through a `lib/api` helper to the backend. Do not filter or sort rows in the browser or in the Next.js server page.
- Express services own WooCommerce/SteadFast/DB access. Next.js must not call external APIs directly.
- Keep `lib/api` read-only and `lib/action` mutation-only. Avoid adding page-local helper files when the server page can hold the page-specific logic.
- Do not add a Next.js API route when a Server Action or server-page helper can call the Express API directly. `/api/auth/[...all]` is the required exception.


<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SteadFast API coverage (audit 2026-12-12)

Backend client: `erp-server/src/utils/steadfast.ts` (+ `courier.service.ts` callers).

Implemented and used:
- POST /create_order (single booking)
- POST /create_order/bulk-order/extended (bulk, per-field errors)
- GET /status_with_return_status_by_cid/{cid}
- GET /status_by_invoice/{invoice}
- GET /status_by_trackingcode/{code}
- GET /trackings_by_invoice/{invoice} (status steps; fetched for invoice lookups and for CID/tracking lookups when SteadFast returns an invoice)
- GET /parcel_states and GET /parcel_states/{state}
- GET /stats
- GET /payments and GET /payments/{id}
- GET /get_balance (also used as the SteadFast connection ping)
- POST /create_pickup_request
- POST /create_return_request, GET /get_return_requests, GET /get_return_request/{id}
- GET /police_stations
- GET /fraud_check/score/{phone}
- POST /webhooks/steadfast (push status/return)

Implemented but intentionally unused (redundant alternatives):
- GET /ping (connection test uses /get_balance, which also validates keys)
- POST /create_order/bulk-order (basic; the extended endpoint is used)
- GET /status_by_cid (basic; the status_with_return_status variant is used)

Available from SteadFast but NOT implemented yet (future work):
- create_order optional fields we never send: `exchange`, `alternative_phone`, `recipient_email`, `total_lot`, `delivery_type` (point delivery). (`item_description` and `note` ARE sent; item_description carries product name + size.)
- create_order response extras ignored: `tracking_link`, `status`, `service_alert` (delay info)
- Error-code branching not done: `SERVICE_TEMPORARILY_SUSPENDED`, `SERVICE_AVAILABILITY_UNAVAILABLE` (`retryable`)
- Tracking steps come from `/trackings_by_invoice/{invoice}`; CID/tracking lookups also fetch the timeline when SteadFast returns the invoice
- /parcel_states and /stats return `cod_amount`, `share`, `success_rate`, `cancel_rate` - only partially surfaced

Conclusion: every endpoint is either fully used or replaced by a better variant; no unique data source is omitted. Remaining gaps are optional feature coverage (mainly exchange parcels, secondary contact/item fields/point delivery, tracking link, service alerts, and specific error-code handling).
