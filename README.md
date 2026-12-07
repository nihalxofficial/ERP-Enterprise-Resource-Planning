# Commerce ERP — Frontend

A modern e-commerce operations and courier management ERP web application built with **Next.js 16 (App Router)**, **React**, **TypeScript**, and **HeroUI v3**.

## Table of Contents

| Section | Description |
| :--- | :--- |
| [1. Overview](#1-overview) | Purpose and high-level summary of the application |
| [2. Core Features & Functionality](#2-core-features--functionality) | Operational modules available to admins and staff |
| [3. Architecture & Page Pattern](#3-architecture--page-pattern) | Server/Client separation, data flow, and UI standards |
| [4. Security & Access Control](#4-security--access-control) | Authentication, role-based access, and secret isolation |
| [5. Tech Stack](#5-tech-stack) | Frameworks, styling, and tooling |
| [6. Getting Started](#6-getting-started) | Prerequisites and local setup |

---

## 1. Overview

Commerce ERP provides a unified operations workspace for managing e-commerce orders, product inventory, customer profiles, courier dispatches, financial profit/loss, staff operations, and system administration.

The frontend acts strictly as a presentation and interaction layer: all data aggregation, external platform communication, and database persistence are delegated to the companion backend service (`erp-server`).

---

## 2. Core Features & Functionality

- **Executive Dashboard:** Real-time store and courier overview metrics, delivery success ratios, recent order activity, top products, top customers, and stock health indicators with flexible date-range filtering.
- **Order Management:** Searchable and filterable order ledger, order creation, customer/status editing, internal & customer notes, bulk status updates, employee assignment, and automated courier dispatch triggers.
- **Products & Inventory:** Catalog management for simple and variable products, product variations and category management, bulk stock & status operations, complete stock movement audit history, and return-to-stock restocking.
- **Customer Directory:** Aggregated buyer profiles with repeat-buyer and cancellation segmentation, order timelines, internal customer notes, and courier delivery/cancellation risk insights.
- **Courier Operations:** Parcel booking (single & bulk), live parcel tracking, return and pickup request management, order edit & resend workflows, delivery reminders, and barcode scan-to-receive tracking.
- **Accounts & Reports:** Revenue vs. Cost of Goods Sold (COGS) profit analysis, expense ledger, courier settlements, and operational performance reports.
- **Team & Operations:** Employee directory, attendance check-in/check-out tracking, and task assignment workflows.
- **Administration & Settings:**
  - **Platform Integrations:** Configure store & courier platform credentials with masked secret inputs, live connection ping tests, and connect/disconnect controls.
  - **Backup & Restore:** Create compressed database snapshots, configure daily/weekly automatic backup schedules with retention limits, download portable backups, and restore snapshots safely.
  - **Account Security & Navigation:** Better Auth password updates with automatic revocation of other active sessions, plus keyboard-accessible (`Ctrl+K`) RBAC-filtered dashboard page search in the top navigation bar.
  - **Role Permissions:** Granular permission matrix controlling module and action access across roles.
  - **Activity Log:** Searchable audit trail recording operational and administrative mutations.

---

## 3. Architecture & Page Pattern

The frontend follows a clean **Server Component → Client Component** pattern:

- **Server Pages (`page.tsx`):** Validate authentication and role permissions, normalize URL search parameters, fetch prepared data through read-only helpers, and pass props to client views.
- **Client Components (`*View.tsx`):** Render the enterprise UI, manage interactive state, update URL search parameters for server-side filtering/sorting/pagination, and invoke Next.js Server Actions for mutations.
- **Zero Direct External Calls:** Browser components and Next.js server helpers never communicate directly with third-party store or courier providers; all requests are routed through the central backend service.

---

## 4. Security & Access Control

- **Session & JWT Authentication:** Powered by Better Auth with secure session cookies and short-lived JWT tokens verified by the backend.
- **Role-Based Access Control (RBAC):** Supports `admin`, `employee`, and `user` roles with granular per-action permissions enforced on both the server-rendered pages and the backend service.
- **Zero Client-Side Secrets:** Store keys, courier secrets, database credentials, and encryption keys never enter client bundles or browser storage.
- **Auditability:** All administrative and operational mutations are logged with actor identity, role, and action summary.

---

## 5. Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript
- **UI & Styling:** HeroUI v3, Tailwind CSS, Lucide Icons, Recharts, React Toastify
- **Authentication:** Better Auth + Prisma Client

---

## 6. Getting Started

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
```

### Documentation
Detailed module-by-module documentation is available in [docs/documentation/index.html](./docs/documentation/index.html).
