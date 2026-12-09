/* Commerce ERP documentation content. Every page reflects the current codebase. */
const S = (title, html) => ({ title, html });
const page = (title, subtitle, badge, sections) => ({ title, subtitle, badge, sections });

const orderStatusPage = (label, value, note) =>
  page(
    `Orders — ${label}`,
    `Orders filtered to WooCommerce status “${value}”. ${note}`,
    "Orders",
    [
      S("Overview", `<p>This is the <strong>${label}</strong> view of the Orders table. It uses the same page as All Orders with <code>?status=${value}</code> in the URL; the Express backend applies the status filter before returning data.</p>`),
      S("Filtering and pagination", `<p>The status filter is part of URL search params. Search, sort and page remain available. Pagination is backend-driven; changing filters resets the page to 1.</p>`),
      S("Actions", `<p>Row actions: view, edit, and assignment. Bulk status changes are available when rows are selected. Order deletion is intentionally not available.</p>`),
      S("Dependencies", `<p>Status changes appear immediately in WooCommerce, dashboard counts, revenue/profit ranges, reports and the order activity feed. Revenue follows WooCommerce’s sales report; profit counts only <code>processing</code>, <code>completed</code> and <code>on-hold</code> orders, so cancelled/refunded/failed orders drop out. Auto-book runs when status becomes <code>processing</code> and the active store has auto-book enabled.</p>`),
    ],
  );

const stockFilterPage = (label, value, explanation) =>
  page(
    `Inventory — ${label}`,
    `WooCommerce products filtered by stock state “${value}”. ${explanation}`,
    "Inventory",
    [
      S("Overview", `<p>This view reuses the Products page with <code>?stock=${value}</code>. WooCommerce supplies live products; the Express backend normalizes and paginates them.</p>`),
      S("Columns and actions", `<p>Product, SKU, price, stock, status, type, categories and actions. Stock adjustments and product edits are available from the product detail/edit screens.</p>`),
      S("Business rules", `<p>Stock is managed by WooCommerce. Low stock is based on <code>low_stock_amount</code>, with fallback threshold <code>2</code> when a product has no low-stock value.</p>`),
      S("Related pages", `<p>Stock changes create Product History records and may create/resolve Low Stock alerts. Revenue/profit use product cost records, not stock state.</p>`),
    ],
  );

const customerFilterPage = (label, value, note) =>
  page(
    `Customers — ${label}`,
    `WooCommerce customer list filtered by “${value}”. ${note}`,
    "Customers",
    [
      S("Overview", `<p>This is the same Customers page with <code>?filter=${value}</code>. The backend derives customer summaries from WooCommerce orders, not from a local customer table.</p>`),
      S("Table behavior", `<p>Search by customer identity, order count/spend columns, sort, and backend pagination. Clicking a customer opens the detail page.</p>`),
      S("Detail page", `<p>Shows contact details, previous orders, cancellations, fraud score when SteadFast returns one, and internal staff notes.</p>`),
    ],
  );

window.ERP_DOCS = {
  nav: [
    { label: "Start", items: [
      { id: "overview", title: "Overview" },
      { id: "getting-started", title: "Getting Started" },
      { id: "auth", title: "Login, Register & Roles" },
    ]},
    { label: "Overview", items: [{ id: "dashboard", title: "Dashboard" }]},
    { label: "Commerce", items: [
      { title: "Orders", children: [
        { id: "orders", title: "All Orders" },
        { id: "order-pending", title: "Pending" },
        { id: "order-processing", title: "Processing" },
        { id: "order-on-hold", title: "On Hold" },
        { id: "order-completed", title: "Completed" },
        { id: "order-cancelled", title: "Cancelled" },
        { id: "order-refunded", title: "Refunded" },
        { id: "order-failed", title: "Failed" },
      ]},
      { title: "Inventory", children: [
        { id: "products", title: "All Products" },
        { id: "product-add", title: "Add Product" },
        { id: "categories", title: "All Categories" },
        { id: "category-add", title: "Add Category" },
        { id: "products-instock", title: "In Stock" },
        { id: "products-low", title: "Low Stock" },
        { id: "products-out", title: "Out of Stock" },
        { id: "return-restock", title: "Return Restock" },
        { id: "product-history", title: "Product History" },
      ]},
      { title: "Customers", children: [
        { id: "customers", title: "All Customers" },
        { id: "customers-repeat", title: "Repeat Buyers" },
        { id: "customers-cancelled", title: "Cancellations" },
        { id: "customers-single", title: "Single Order" },
        { id: "customer-detail", title: "Customer Detail" },
      ]},
      { title: "Courier", children: [
        { id: "courier", title: "All Bookings" },
        { id: "courier-add", title: "Add Booking" },
        { id: "tracking", title: "Tracking" },
        { id: "returns", title: "Return Requests" },
        { id: "pickups", title: "Pickup Request" },
        { id: "manage-resend", title: "Order Edit & Resend" },
        { id: "reminders", title: "Reminders" },
        { id: "scan", title: "Barcode Scan" },
      ]},
    ]},
    { label: "Finance", items: [
      { title: "Accounts", children: [
        { id: "accounts", title: "Overview" },
        { id: "revenue", title: "Revenue" },
        { id: "profit", title: "Profit" },
        { id: "settlements", title: "Settlements" },
        { id: "expenses", title: "Expenses" },
      ]},
      { id: "reports", title: "Reports" },
    ]},
    { label: "Workspace", items: [
      { title: "Employees", children: [
        { id: "employees", title: "All Employees" },
        { id: "attendance", title: "Attendance" },
        { id: "tasks", title: "Tasks" },
      ]},
      { title: "Settings", children: [
        { id: "settings", title: "Settings Overview" },
        { id: "permissions", title: "Permissions" },
        { id: "activity", title: "Activity Log" },
        { id: "stores", title: "Stores" },
        { id: "backup", title: "Backup" },
        { id: "password", title: "Password" },
      ]},
    ]},
    { label: "Manual", items: [
      { id: "features", title: "Features & Functionality" },
      { id: "workflows", title: "Business Workflows" },
      { id: "dependencies", title: "Page Dependencies" },
      { id: "data-model", title: "Data & Database" },
      { id: "security", title: "Security & Permissions" },
      { id: "integrations", title: "Integrations" },
      { id: "troubleshooting", title: "Troubleshooting" },
      { id: "faq", title: "FAQ" },
      { id: "glossary", title: "Glossary" },
      { id: "coverage", title: "Coverage & Accuracy" },
    ]},
  ],

  pages: {
    overview: page("Commerce ERP", "Official operational manual for the current ERP implementation. It explains every page, action, backend flow, database dependency and external integration that actually exists.", "System manual", [
      S("What this system is", `<p>A Next.js operations dashboard backed by Express and PostgreSQL. WooCommerce is the source of inventory/orders/customers. SteadFast is the courier source. The ERP stores workflow data such as expenses, reminders, assignments, attendance, tasks, permissions, activity and backup snapshots.</p>`),
      S("Architecture", `<div class="flow"><span class="flow-step">Next.js pages</span><span class="flow-arrow">→</span><span class="flow-step">Server Actions / lib/api</span><span class="flow-arrow">→</span><span class="flow-step">Express JWT + RBAC</span><span class="flow-arrow">→</span><span class="flow-step">Services</span><span class="flow-arrow">→</span><span class="flow-step">PostgreSQL / Woo / SteadFast</span></div><p>The dashboard client never talks directly to Express for reads; server components and Server Actions call the backend through helpers.</p>`),
      S("Roles in this build", `<div class="table-wrap"><table><thead><tr><th>Role</th><th>Access</th></tr></thead><tbody><tr><td><code>admin</code></td><td>All pages and permissions.</td></tr><tr><td><code>employee</code></td><td>Dashboard and operational pages; deletes and permission management are off by default.</td></tr><tr><td><code>user</code></td><td>Login/register only; dashboard is blocked.</td></tr></tbody></table></div>`),
      S("Actual status", `<div class="callout success"><div class="callout-title">Production-ready core</div><p>Auth, orders, products, customers, courier, accounts, reports, employees, settings and database-backed workflows are implemented and connected.</p></div><div class="callout warn"><div class="callout-title">Known limitations</div><p>Stock remains Woo absolute-write based with conflict detection; backups stay in the same PostgreSQL DB; no separate client role exists; live Woo/SteadFast writes were not destructively tested during documentation.</p></div>`),
    ]),

    "getting-started": page("Getting Started", "Set up the ERP, sign in, understand the two applications, and configure the active store.", "Start here", [
      S("Applications", `<div class="metric-grid"><div class="mini-card"><strong>Frontend</strong><span>Next.js 16 · App Router · Better Auth</span></div><div class="mini-card"><strong>Backend</strong><span>Express 5 · Prisma 7 · PostgreSQL</span></div><div class="mini-card"><strong>External</strong><span>WooCommerce REST · SteadFast API</span></div></div>`),
      S("Environment", `<p>Frontend env: <code>DATABASE_URL</code>, <code>BETTER_AUTH_SECRET</code>, <code>BETTER_AUTH_URL</code>, <code>ERP_SERVER_URL</code>. Backend env includes database, WooCommerce, SteadFast, WordPress upload, <code>ENCRYPTION_KEY</code> and <code>CRON_SECRET</code>.</p><div class="callout danger"><div class="callout-title">Never expose secrets</div><p>Never put Woo/SteadFast secrets in frontend code or public env variables.</p></div>`),
      S("Run locally", `<pre><code>cd erp &amp;&amp; npm run dev
cd erp-server &amp;&amp; npm run dev</code></pre><p>Frontend: <code>http://localhost:3000</code>. Backend: <code>http://localhost:5000</code>. Health: <code>GET /api/health</code>.</p>`),
      S("First login", `<ol><li>Register at <code>/auth/register</code>.</li><li>New accounts start as <code>user</code> and cannot open the dashboard.</li><li>An admin must promote the account to <code>employee</code> or <code>admin</code> in Employees.</li><li>Sign in at <code>/auth/login</code>.</li></ol>`),
      S("Configure store", `<p>Go to Settings → Stores. Save WooCommerce and SteadFast credentials, test connections, and enable Auto-book if Processing orders should create SteadFast parcels automatically.</p>`),
    ]),

    auth: page("Login, Register & Roles", "Authentication uses Better Auth with email/password, JWT and database sessions. Login and registration are separate pages.", "Security", [
      S("Pages", `<div class="table-wrap"><table><thead><tr><th>Route</th><th>Purpose</th></tr></thead><tbody><tr><td><code>/auth/login</code></td><td>Sign in. User role is sent to <code>/unauthorized</code>.</td></tr><tr><td><code>/auth/register</code></td><td>Create account with default role <code>user</code>.</td></tr><tr><td><code>/unauthorized</code></td><td>Role/access denial page.</td></tr></tbody></table></div>`),
      S("Session guard", `<p>The dashboard layout calls <code>getUserSession()</code> and <code>requireAuth("admin","employee")</code>. <code>proxy.ts</code> also checks the session before protected routes. Session and permission lookups are request-cached.</p>`),
      S("JWT to Express", `<p>Frontend server helpers request a Better Auth JWT, cache it per request, and send <code>Authorization: Bearer …</code>. Express verifies the token through JWKS using <code>jose-cjs</code>, loads the current user and checks active status.</p>`),
      S("Role changes", `<p>Admins can change roles on Employees. Admin accounts and self-role changes are locked. Existing sessions are invalidated if a user is deleted; role changes apply on the next request from the database.</p>`),
      S("Logout & navigation", `<p>Public and dashboard navigation include sign-out (styled as a red action button in the dashboard header). <code>authClient.signOut()</code> clears the session and returns to home. The top dashboard bar also provides an RBAC-filtered page search (<code>Ctrl+K</code>) and quick profile link to <code>/settings/password</code>.</p>`),
    ]),

    dashboard: page("Dashboard", "Operational overview of WooCommerce sales, SteadFast courier outcomes, product counts and today’s reminders.", "Overview", [
      S("Cards", `<div class="card-grid"><div class="mini-card"><strong>Revenue / orders</strong><span>Live WooCommerce sales report for the selected range.</span></div><div class="mini-card"><strong>Gross / net profit</strong><span>Product-cost based; expenses subtracted for net profit.</span></div><div class="mini-card"><strong>Courier totals</strong><span>Booked Today, Booked, Delivered, Partial Delivery and Cancelled from SteadFast.</span></div><div class="mini-card"><strong>Live courier</strong><span>Current Balance, In Transit and Active Returns.</span></div><div class="mini-card"><strong>Today’s reminders</strong><span>PostgreSQL reminders due today in store timezone.</span></div></div>`),
      S("Active Returns vs parcel states", `<p><strong>Active Returns</strong> counts SteadFast return requests on the latest <code>GET /get_return_requests</code> page whose status is <code>pending</code>, <code>approved</code> or <code>processing</code>. The <strong>Parcel States Summary</strong> row “Return Requests” is different: it counts parcels currently in SteadFast’s <code>return_requests</code> parcel state. A newly created return request can stay <code>pending</code> while the parcel remains in its previous state, so the two numbers may differ.</p>`),
      S("COD processing completion", `<p>The <strong>COD Processing</strong> card is the live queue of delivered parcels whose COD is still being settled. A payout row in <strong>Accounts → Settlements</strong> is the definitive “COD processing complete” signal for the parcels included in that payout. The ERP does not send an automatic notification for a new payout; the daily reconcile only updates <code>CourierBooking.lastStatus</code> and Woo metadata.</p>`),
      S("Range and refresh", `<p>Range selection updates URL params; the server page refetches. Refresh re-renders the server page. No client-side financial calculation is used.</p>`),
      S("Dependencies", `<p>Revenue and order cards depend on Woo. Courier cards depend on SteadFast. Reminders depend on the ERP database. Profit depends on product costs and expenses.</p>`),
      S("Failure behavior", `<p>External API warnings are shown in the page. Customer/order pages remain available if one source fails. Auto-book/status synchronization is separate and may be delayed.</p>`),
    ]),

    orders: page("Orders", "WooCommerce order management: search, status filters, sorting, pagination, detail, edit, assignment, bulk status and resend.", "Commerce", [
      S("Table", `<p>Columns include order, customer, status, total, items, payment, date and actions. Search, status, sort and page are URL params; Express applies filters and pagination.</p>`),
      S("Row actions", `<p><strong>View</strong> opens the detail dialog. <strong>Edit</strong> opens the order form. <strong>Assignment</strong> and <strong>activity</strong> are inside Details. <strong>Delete is not available</strong> by design.</p>`),
      S("Bulk status", `<p>Select rows, choose a status, and apply. The backend updates each order, optionally auto-books Processing orders, and returns per-order failures. Bulk requires <code>bulkManage</code>.</p>`),
      S("Edit flow", `<div class="flow"><span class="flow-step">Edit form</span><span class="flow-arrow">→</span><span class="flow-step">Server Action</span><span class="flow-arrow">→</span><span class="flow-step">Express</span><span class="flow-arrow">→</span><span class="flow-step">Woo REST</span><span class="flow-arrow">→</span><span class="flow-step">Revalidate</span></div><p>Edits write both billing and shipping. Country is fixed to BD; district code is mapped from the visible district name. Order creation is handled in WooCommerce, not this ERP.</p>`),
      S("Resend", `<p>Resend is performed from Courier → Order Edit &amp; Resend, using <code>resendParcel</code>. It creates a new consignment; Woo order data is updated first.</p>`),
      S("Permissions", `<p><code>viewOrders</code>, <code>manageOrder</code>, <code>bulkManage</code>, <code>bulkDelete</code>, <code>resendParcel</code>. Admin has all; employee defaults exclude deletes.</p>`),
    ]),

    "order-pending": orderStatusPage("Pending", "pending", "Usually payment or confirmation is still pending."),
    "order-processing": orderStatusPage("Processing", "processing", "This is the status that can trigger auto-booking."),
    "order-on-hold": orderStatusPage("On Hold", "on-hold", "Not treated as a completed sale for profit calculations."),
    "order-completed": orderStatusPage("Completed", "completed", "Included in revenue/profit status calculations."),
    "order-cancelled": orderStatusPage("Cancelled", "cancelled", "Excluded from profit order aggregation."),
    "order-refunded": orderStatusPage("Refunded", "refunded", "Excluded from profit order aggregation."),
    "order-failed": orderStatusPage("Failed", "failed", "Excluded from profit order aggregation."),

    products: page("Inventory — All Products", "WooCommerce product and variation management with live stock, categories, pricing and cost records.", "Commerce", [
      S("Table", `<p>Product, SKU, type, price, stock, status and category. Search, stock/type filters, sort and pagination run in Express/Woo.</p>`),
      S("Simple vs. Variable management", `<div class="table-wrap"><table><thead><tr><th>Mode</th><th>Where to manage</th><th>What is managed</th></tr></thead><tbody><tr><td><strong>Simple product</strong></td><td><code>/products</code> → Edit dialog or <code>/products/[id]</code></td><td>Parent SKU, regular/sale price, parent stock management (quantity &amp; low-stock threshold), categories, main image, ERP cost and description.</td></tr><tr><td><strong>Variable product (parent)</strong></td><td><code>/products/[id]</code> → <strong>Edit product</strong></td><td>Name, optional parent SKU, status, categories, main image, ERP cost, description and <strong>Attributes</strong> (e.g. Size, Color, Material with comma-separated options). Parent price and parent stock are disabled because WooCommerce tracks them per variation.</td></tr><tr><td><strong>Product variations</strong></td><td><code>/products/[id]</code> → <strong>Variations</strong> table (Add / Edit / Delete / In / Out)</td><td>Per-variation attribute selection, regular/sale price, unique optional SKU (blank if inheriting parent), status, stock management, stock quantity, and per-variation image (uploaded to WordPress Media Library and linked by attachment ID).</td></tr></tbody></table></div><p>When WooCommerce returns the parent SKU for a variation without its own SKU, the ERP displays <code>—</code> in the table and leaves the Edit Variation SKU input blank to prevent duplicate-SKU conflicts.</p>`),
      S("Stock adjustment", `<p>Single-product/variation stock uses <code>adjustStock</code>. It reads Woo stock, applies the delta, writes, verifies, and records a conflict in Activity Log if another system changed stock.</p><div class="callout warn"><div class="callout-title">Concurrency</div><p>Woo REST has no atomic relative stock endpoint. ERP changes are serialized, but a simultaneous live order can still produce an oversell window.</p></div>`),
      S("Cost and profit", `<p>Product cost is stored in <code>ProductCost</code>. Missing cost excludes costed revenue and lowers COGS coverage; it is not silently replaced.</p>`),
      S("History", `<p>Stock/price changes create Product History logs with actor, time and before/after values.</p>`),
    ]),

    "product-add": page("Add Product", "Create simple or variable WooCommerce products, upload images, assign categories and optionally create variations.", "Commerce", [
      S("Simple product flow", `<p>Select <strong>Simple product</strong>, fill name, optional SKU, status, categories, main image, ERP cost, regular/sale price, stock quantity/threshold and description. Submits directly to <code>POST /products</code> and saves ERP cost.</p>`),
      S("Variable product flow", `<p>Select <strong>Variable product</strong> to configure:</p><ul><li><strong>Parent details:</strong> Name, optional parent SKU, status, categories, main image, ERP cost and description (parent <code>manage_stock</code> is kept <code>false</code>; parent price is not sent).</li><li><strong>Default variation pricing &amp; stock:</strong> Default regular price (required), default sale price, per-variation stock toggle, default stock quantity and low-stock threshold.</li><li><strong>Dynamic attributes:</strong> Add, rename or remove attributes (e.g. Size, Color, Weight) with comma-separated options.</li><li><strong>Generated variations table:</strong> Customize each combination&apos;s unique SKU (optional), regular price, sale price, stock quantity and click <strong>Image</strong> to open the Variation Image modal (WordPress Media upload or URL).</li></ul><p>The backend creates the parent variable product first, batch-creates up to 100 variations via <code>/products/:id/variations/batch</code> (chunks of 50), saves ERP cost and redirects to <code>/products/[id]</code>.</p>`),
      S("Failure behavior", `<p>Duplicate SKUs across parent/variations are validated before submit. If product creation succeeds but any variation or cost call returns a warning, the product remains in WooCommerce and warnings are displayed so you can adjust variations on <code>/products/[id]</code>.</p>`),
    ]),

    categories: page("Inventory — Categories", "Manage WooCommerce product categories and parent relationships.", "Commerce", [
      S("Table", `<p>Category name, slug, parent, count and actions. Categories are WooCommerce data.</p>`),
      S("Create / edit / delete", `<p>Admin/employee with <code>manageCategories</code> can create/update; delete requires <code>deleteCategory</code>. Deleting a category does not delete products.</p>`),
      S("Dependencies", `<p>Category changes affect product forms, product filters and Woo storefront navigation.</p>`),
    ]),

    "category-add": page("Add Category", "Create a WooCommerce category with name, parent, description and image.", "Commerce", [
      S("Flow", `<p>Form → <code>createProductCategory</code> Server Action → Express → Woo. Image upload goes through the Next upload action → Express → WordPress media.</p>`),
      S("Notes", `<p>Slug is generated by WooCommerce. Parent category uses the selected Woo category. Category count updates after products are assigned.</p>`),
    ]),

    "products-instock": stockFilterPage("In Stock", "instock", "Products Woo marks as in stock."),
    "products-low": stockFilterPage("Low Stock", "low", "Products at or below the configured low-stock threshold."),
    "products-out": stockFilterPage("Out of Stock", "outofstock", "Products Woo marks as out of stock."),

    "return-restock": page("Return Restock", "Review cancelled/returned Woo orders and restore product stock, with duplicate-restock protection.", "Inventory", [
      S("Stats", `<div class="metric-grid"><div class="mini-card"><strong>Return Orders</strong><span>Cancelled orders available to review.</span></div><div class="mini-card"><strong>Return Units</strong><span>Line-item quantity total.</span></div><div class="mini-card"><strong>Selected Units</strong><span>Units in selected orders.</span></div></div>`),
      S("Bulk selection", `<p>Select rows or select all, then use Bulk restore. Each line item calls the stock-in path for simple products or variations.</p>`),
      S("Duplicate guard", `<p><code>ReceivedLog.stockRestored</code> is checked. Already-restocked orders are excluded from candidates; successful restock marks the order/ReceivedLog.</p><div class="callout warn"><div class="callout-title">Woo cancel behavior</div><p>Depending on Woo settings, cancellation may already restore stock. Confirm store policy before using ERP restock to avoid double stock.</p></div>`),
      S("Flow", `<div class="flow"><span class="flow-step">Cancelled Woo order</span><span class="flow-arrow">→</span><span class="flow-step">Return Restock</span><span class="flow-arrow">→</span><span class="flow-step">restoreProductStocks</span><span class="flow-arrow">→</span><span class="flow-step">Woo stock + Product History</span></div>`),
      S("Finance impact", `<p>Restock only increases Woo stock and writes Product History. It does not change revenue, COGS or profit. The candidate list only shows cancelled orders, so revenue/profit already drop out when the order is cancelled/refunded. Return charges are expensed separately from the received scan, not from restock.</p>`),
    ]),

    "product-history": page("Product History", "Read-only audit of stock and price changes with actor, time and before/after values.", "Inventory", [
      S("Table", `<p>When, product, change, type, before, after, changed by and note. Stock rows show quantity and stock values; price rows show price before/after.</p>`),
      S("Filters", `<p>Search left; type filter and sort on the top-right. Types: in, out, adjust, return restock, price.</p>`),
      S("Sources", `<p>Product edits, stock adjustment, bulk stock, return restock and price changes write <code>StockLog</code>. Reconciliation conflicts are recorded in Activity Log.</p>`),
    ]),

    customers: page("Customers", "WooCommerce customer directory derived from customer/order data with repeat, cancellation and single-order views.", "Commerce", [
      S("Filters", `<p>All, Repeat Buyers, Cancellations, Single Order. Search and sort are URL params; Express paginates.</p>`),
      S("Detail", `<p>Open a customer for contact details, previous orders, cancellations, SteadFast fraud score and internal notes.</p>`),
      S("Data source", `<p>Customer identity and order history come from WooCommerce. Notes and fraud lookup are ERP/SteadFast-side.</p>`),
    ]),
    "customers-repeat": customerFilterPage("Repeat Buyers", "repeat", "Customers with more than one order."),
    "customers-cancelled": customerFilterPage("Cancellations", "cancelled", "Customers with at least one cancelled order."),
    "customers-single": customerFilterPage("Single Order", "single", "Customers with exactly one order."),

    "customer-detail": page("Customer Detail", "One customer’s contact information, history, cancellations, fraud score and staff notes.", "Commerce", [
      S("Sections", `<p>Profile, stats, previous orders, cancelled orders, fraud score and internal notes. Order rows navigate back to Orders.</p>`),
      S("Internal notes", `<p>Staff-only notes are stored in PostgreSQL. Add/delete uses Server Actions and Activity Log audit. Notes are not shown to the customer.</p>`),
      S("Fraud score", `<p>Optional SteadFast phone lookup. If SteadFast is not configured or has no match, the record can be empty; it is not invented.</p>`),
    ]),

    courier: page("Courier — All Bookings", "SteadFast active parcel states: In Review, Delivery Processing, COD Processing and Return Requests.", "Commerce", [
      S("States", `<p>Four live SteadFast parcel states: <code>in_review</code>, <code>delivery_processing</code>, <code>cod_processing</code> and <code>return_requests</code>. “All active states” includes all four. If a parcel appears in more than one returned list, it is deduplicated by consignment/invoice and the <code>return_requests</code> row wins.</p>`),
      S("Table", `<p>Consignment, invoice, recipient, phone, COD, state, tracking and action. The State chip uses the parcel-state label (In Review / Delivery Processing / COD Processing / Return Requests), not the raw delivery status. Pagination is backend-driven.</p>`),
      S("Stats cards", `<p>SteadFast Balance, In Review, Delivery Processing, COD Processing and Return Requests. These are parcel-state counts, not return-request statuses. COD Processing shows the still-unsettled COD amount; it is not proof that a payout was received.</p>`),
      S("Return handling", `<p>A return request starts as <code>pending</code> and does not immediately change the booking state. After SteadFast approves/processes it, the parcel can appear in the Return Requests state. When the return is completed, the parcel leaves the active state list. See <strong>Return Requests</strong> for the return-request lifecycle.</p>`),
      S("Data limit", `<p>SteadFast exposes active states, not a complete historical delivered list. The ERP also keeps booking claim/history data locally where implemented.</p>`),
      S("Actions", `<p>Track, manage/edit, return request and scan workflows link from this area.</p>`),
    ]),

    "courier-add": page("Add Booking", "Create one SteadFast parcel or bulk-book unbooked Woo processing orders.", "Commerce", [
      S("Single booking", `<p>Invoice, recipient, phone, address and COD. Phone is normalized/validated as 11-digit BD; address is required. A booking claim is created before the SteadFast request.</p>`),
      S("Bulk booking", `<p>Supports up to 500 parcels per request. The picker lists only <strong>unbooked Woo <code>processing</code> orders</strong> (100 per page, up to 1,000 scanned, latest first); already-booked processing orders are excluded. Select all selects every eligible row, not a fixed 50. Selection is sent to SteadFast’s <code>POST /create_order/bulk-order/extended</code>; failed rows stay selected, turn red, and show their own error message. Booked invoices are blocked; failed/pending claims are retried.</p>`),
      S("COD rules", `<p>COD is total only for COD orders; prepaid orders send 0. Manual free-form booking must supply the intended COD.</p>`),
      S("Failure behavior", `<p>Failed SteadFast requests leave a failed <code>CourierBooking</code>; retry checks status by invoice before rebooking.</p>`),
    ]),

    tracking: page("Tracking", "Look up a SteadFast parcel by consignment ID, invoice or tracking code.", "Commerce", [
      S("Search", `<p>Choose mode, enter value, submit. The backend calls SteadFast tracking and returns recipient, status, COD, tracking and delivery timeline if available.</p>`),
      S("Status sources", `<p>Consignment lookup uses <code>GET /status_with_return_status_by_cid/{id}</code>. For a returning parcel SteadFast can put the return status inside <code>delivery_status</code> (for example <code>cancelled_return_rider_assigned</code>); the ERP shows the base delivery status and the return status as separate chips. Invoice lookup uses <code>GET /status_by_invoice/{invoice}</code>; tracking-code lookup uses <code>GET /status_by_trackingcode/{code}</code>. Invoice lookups also load <code>GET /trackings_by_invoice/{invoice}</code> for the full step timeline.</p>`),
      S("Limitations", `<p>Rider name/phone and some history may be unavailable from the SteadFast API. The page does not fabricate missing fields.</p>`),
    ]),

    returns: page("Return Requests", "Create and review SteadFast return requests.", "Commerce", [
      S("Create", `<p>Choose Consignment ID, Invoice or Tracking Code; exactly one identifier is required. Reason is optional. Consignment IDs are sent as an integer when numeric. The backend calls <code>POST /create_return_request</code> on the active SteadFast store.</p>`),
      S("Statuses", `<div class="table-wrap"><table><thead><tr><th>Return request status</th><th>Meaning</th></tr></thead><tbody><tr><td><code>pending</code></td><td>Request created, waiting for SteadFast approval.</td></tr><tr><td><code>approved</code></td><td>Return approved.</td></tr><tr><td><code>processing</code></td><td>Return is in progress.</td></tr><tr><td><code>completed</code></td><td>Return completed.</td></tr><tr><td><code>cancelled</code></td><td>Return request cancelled.</td></tr></tbody></table></div>`),
      S("Lifecycle & main booking", `<p>Creating a return request does <strong>not</strong> change the booking’s current parcel state; the request starts as <code>pending</code>. After SteadFast approves/processes it, the parcel may move to the <code>return_requests</code> state and the All Bookings list shows “Return Requests”. When the return is completed, the parcel leaves the active states. SteadFast has no separate documented “returned” delivery status; the return request status is the source of truth.</p>`),
      S("Finance impact", `<p>Creating or approving a return request does not change Woo revenue or profit by itself. Revenue/gross profit only drop when the Woo order is cancelled/refunded. Scanning the returned parcel can create a Return expense (net profit), and Return Restock only restores stock. Do not expense the product amount again if the order is refunded.</p>`),
      S("List", `<p>Existing requests load from <code>GET /get_return_requests</code> and show Pending, Approved, Processing, Completed or Cancelled with status colours. A newly created request is added to the list immediately. If the list request fails, this page currently shows an empty list; the Dashboard <strong>Active Returns</strong> card shows N/A and the page’s partial-data banner when the same API fails.</p>`),
      S("Details & tracking", `<p>Each row shows the return request ID and Consignment ID. <strong>Details</strong> opens <code>GET /get_return_request/{id}</code> with the parcel it belongs to: recipient, phone, address, COD, delivery/return status, invoice and tracking code. <strong>Track</strong> opens the tracking page using the best available identifier (consignment, invoice or tracking code).</p>`),
      S("Duplicates", `<p>A second request for the same parcel is rejected by SteadFast. The ERP shows “A return request already exists for this parcel…” with a 409 instead of an HTTP code.</p>`),
      S("After request", `<p>Successful requests are listed; a “Scan returned parcel” action opens Barcode Scan prefilled with the request target.</p>`),
      S("Permissions", `<p><code>manageReturns</code>.</p>`),
    ]),

    pickups: page("Pickup Request", "Request a SteadFast rider pickup with the required police station, address and contact number.", "Commerce", [
      S("Required fields", `<p>Police station (loaded from SteadFast <code>GET /police_stations</code>), pickup address and an 11-digit contact number. The backend sends <code>police_station_id</code>, <code>address</code> and <code>contact_number</code> to <code>POST /create_pickup_request</code>.</p>`),
      S("SteadFast address ID quirk", `<p>SteadFast’s live API requires <code>address_id</code> even though its public docs call it optional. The ERP sends <code>STEADFAST_PICKUP_ADDRESS_ID</code> (default <code>1</code>) or the request’s saved address ID. The visible pickup location still comes from the address field.</p>`),
      S("Police station search", `<p>The form has a search field above the required police station selector. It searches by thana, district and SteadFast search tags (including Bangla names). Inactive and test stations are filtered out; all active districts/stations are returned by the backend.</p>`),
      S("Optional fields", `<p>Estimated parcel quantity (<code>estim_qty</code>) and note.</p>`),
      S("Submit flow", `<div class="flow"><span class="flow-step">Pickup form</span><span class="flow-arrow">→</span><span class="flow-step">Server Action</span><span class="flow-arrow">→</span><span class="flow-step">Express</span><span class="flow-arrow">→</span><span class="flow-step">SteadFast create_pickup_request</span></div><p>Success shows the SteadFast message, pickup ID, requested time and status. The ERP does not store a local pickup history.</p>`),
      S("Validation and errors", `<p>Contact number must match <code>01XXXXXXXXX</code>; police station is required; estimated quantity must be a whole number. SteadFast field errors (for example <code>address id</code> or <code>contact number</code>) are surfaced directly instead of a generic HTTP code.</p>`),
      S("Permissions", `<p><code>managePickups</code> for both the police-station list and the pickup request.</p>`),
    ]),

    "manage-resend": page("Order Edit & Resend", "Load a Woo order, correct customer/address/COD/note, save to Woo, then resend as a new SteadFast parcel.", "Commerce", [
      S("Edit first", `<p>Search order ID. Edits update Woo billing and shipping, not the already-booked SteadFast parcel. Country is BD; state code is normalized.</p>`),
      S("Resend", `<p>Resend creates a new invoice suffix and a new claim, then calls the dedicated <code>/courier/resend</code> endpoint requiring <code>resendParcel</code>.</p>`),
      S("Duplicate protection", `<p>CourierBooking invoice claims prevent duplicate booking. If the original parcel must not be used, this creates a new consignment rather than editing SteadFast.</p>`),
    ]),

    reminders: page("Reminders", "PostgreSQL exchange and reschedule follow-ups with due date/time and completion status.", "Commerce", [
      S("Table", `<p>Type, reference, due time, status and note. Stats show pending, done and today count.</p>`),
      S("Create/update/delete", `<p>Server Actions write to PostgreSQL. Due date is selected with HeroUI date/time controls; the backend stores the ISO timestamp.</p>`),
      S("Dashboard", `<p>Today’s pending reminders appear on Dashboard using store timezone.</p>`),
    ]),

    scan: page("Barcode Scan", "Scan a SteadFast consignment barcode, verify live status and mark a returned parcel received.", "Commerce", [
      S("Scan", `<p>Enter/scan consignment ID, submit. The backend looks up SteadFast tracking and shows current status/timeline.</p>`),
      S("Mark received", `<p>After a successful lookup, “Mark received &amp; open restock” creates a received log (deduplicated by consignment/invoice) and navigates to Return Restock with the invoice.</p>`),
      S("Validation", `<p>Consignment/invoice is required; return charge is numeric and non-negative. A duplicate received scan returns 409 instead of creating another expense.</p>`),
      S("Return charge", `<p>A positive return charge creates a <code>Return</code> expense in the same transaction as the received log. It reduces net profit; it does not reduce revenue or COGS.</p>`),
    ]),

    accounts: page("Accounts — Overview", "Revenue, cost, gross profit, expenses, net profit, COD and SteadFast settlement position for a date range.", "Finance", [
      S("Formulas", `<div class="table-wrap"><table><thead><tr><th>Metric</th><th>Formula / source</th></tr></thead><tbody><tr><td>Revenue</td><td>WooCommerce sales report for selected range.</td></tr><tr><td>COGS</td><td>Sold quantity × product cost. Missing cost excluded.</td></tr><tr><td>Gross profit</td><td>Costed revenue − COGS.</td></tr><tr><td>Expenses</td><td>PostgreSQL Expense entries in store-timezone date range.</td></tr><tr><td>Return charges</td><td>Expense category “Return”.</td></tr><tr><td>Net profit</td><td>Gross profit − expenses.</td></tr></tbody></table></div>`),
      S("Order status filter", `<p>Order aggregation counts only Woo statuses <code>processing</code>, <code>completed</code> and <code>on-hold</code>. Cancelled/refunded/failed/pending are excluded.</p>`),
      S("Cancel & return impact", `<p>Revenue is read from WooCommerce’s sales report on every page load, not stored as a snapshot. Cancelling/refunding the Woo order changes revenue on the next load. Profit is recalculated from processing/completed/on-hold orders, so cancelled/refunded/failed orders drop out of COGS and product revenue. A SteadFast return request alone does not change the Woo order status or revenue/gross profit; a positive return charge is recorded as a Return expense and reduces net profit. Return Restock only restores stock and does not change revenue or profit.</p>`),
      S("Limitations", `<p>SteadFast payouts are settlements, not courier-charge accounting. Courier charges require manual expense entry unless a charge API is available.</p>`),
    ]),

    revenue: page("Accounts — Revenue", "Sales totals and product-level revenue for the selected range.", "Finance", [
      S("Source", `<p>WooCommerce sales report. Date range follows store timezone boundaries.</p>`),
      S("Recalculation & refunds", `<p>Revenue is recalculated on every page load; there is no ERP revenue snapshot. A cancelled or refunded order is reflected by Woo on the next load. Partial refunds can leave the order <code>completed</code>: Woo’s report nets the refund while the profit page uses line-item totals, so a small revenue/profit difference is possible.</p>`),
      S("Use", `<p>Compare revenue across ranges; drill into product revenue and units sold. Profit pages additionally subtract COGS and expenses.</p>`),
    ]),

    profit: page("Accounts — Profit", "Gross/net profit, COGS coverage, expenses and product profitability.", "Finance", [
      S("Calculations", `<p>Gross profit uses costed revenue only. Net profit subtracts recorded expenses; a negative net profit is shown as a loss. COGS coverage shows how much revenue has known product cost.</p>`),
      S("Missing costs", `<p>Products without <code>ProductCost</code> are excluded from costed revenue/profit and reduce coverage; the UI shows warnings/flags rather than guessing cost.</p>`),
      S("Status scope", `<p>Only processing/completed/on-hold orders are included in order-level profit aggregation.</p>`),
      S("Cancel/return impact", `<p>Cancelling or refunding the Woo order removes it from product revenue, COGS and gross profit on the next load. A return request alone does not change the Woo order status, so the sale remains in gross profit; only a recorded Return expense reduces net profit. Return Restock does not change profit.</p>`),
    ]),

    settlements: page("Accounts — Settlements", "SteadFast balance, payouts and parcel-state settlement context.", "Finance", [
      S("Data", `<p>Balance, COD transit and payouts come from SteadFast. The payouts table is paginated (10 per page) from <code>GET /payments</code>; the detail view calls <code>GET /payments/{id}</code> with non-digits stripped from the payment ID.</p>`),
      S("Payment details", `<p>Each payout row has a <strong>View</strong> action. The detail shows payout amount, method, status, date and every settled parcel with consignment, invoice, tracking, amount and status. SteadFast returns the invoice for reconciliation.</p>`),
      S("COD completion", `<p>A new row in <strong>Payouts</strong> is the definitive evidence that the included parcels’ COD processing is complete. The Courier page’s COD Processing card shows only what is still unsettled; a decrease there is not by itself proof of a payout.</p>`),
      S("Use", `<p>Reconcile amount received from SteadFast against delivered COD. Missing API values are shown as unavailable, not zero. The ERP does not send an automatic notification when a payout arrives; check this page.</p>`),
    ]),

    expenses: page("Accounts — Expenses", "Create and delete PostgreSQL expense entries used by net profit.", "Finance", [
      S("Fields", `<p>Date, category, amount, payment method, reference, note and creator. Amount must be numeric/non-negative.</p>`),
      S("Effects", `<p>Expense total reduces net profit in the selected range. Return-category expenses count as return charges. Return charges should cover courier/return costs only; the product sale is reversed by cancelling/refunding the Woo order, not by a second expense. Creating/deleting is written to Activity Log.</p>`),
      S("Permissions", `<p><code>viewAccounts</code>, <code>manageExpense</code>, <code>deleteExpense</code>.</p>`),
    ]),

    reports: page("Reports", "Sales trend, courier outcomes, operation counts, employee performance and full CSV export.", "Finance", [
      S("Range", `<p>7 days, 30 days, 6 months or 1 year. Range is URL state and backend-calculated using store timezone.</p>`),
      S("Cards and tables", `<p>Sales/order totals, delivery success, cancel rate, exchange/reschedule reminders, received parcels, return charges, barcode return ratio and employee performance.</p>`),
      S("CSV", `<p>Export includes metadata (range/from/to/generated at/currency), summary, courier, operations, sales by period and employee performance—not only the chart.</p>`),
      S("Permissions", `<p><code>viewReports</code>; employees have it by default.</p>`),
    ]),

    employees: page("Employees", "Admin user account list, profile editing and role management; attendance/tasks are permission-aware subpages.", "Workspace", [
      S("Table", `<p>Name/email, role, status, department, joined, last login and profile action. Search, role/status filters, sort and pagination are backend-driven.</p>`),
      S("Role management", `<p>Admins change user ↔ employee. Admin accounts and self-role changes are locked. New registrations are <code>user</code>.</p>`),
      S("Profile edit", `<p>Edit name, phone, department, designation, employee code and active/suspended status. Admin profiles are protected.</p>`),
      S("Permissions", `<p>List/role/profile requires <code>manageEmployees</code>. Attendance and tasks require <code>viewDashboard</code>.</p>`),
    ]),

    attendance: page("Employees — Attendance", "Daily attendance with date filter and store-timezone date keys.", "Workspace", [
      S("Table", `<p>Employee, department, check-in, check-out and status. Admin can check in/out another employee for the selected date; employees can act only for themselves.</p>`),
      S("Date filter", `<p>HeroUI date picker. Date key uses store timezone (<code>Asia/Dhaka</code>), not Vercel UTC.</p>`),
      S("Rules", `<p>One record per user/date; check-in first, then check-out. Dates other than today are read-only for self-service actions.</p>`),
    ]),

    tasks: page("Employees — Tasks", "Work assignment board. Admins assign tasks; employees update their own task status.", "Workspace", [
      S("Create", `<p>Admin selects employee, title and details. Task is stored in PostgreSQL and Activity Log records assignment.</p>`),
      S("Status", `<p>To do, In progress, Done, Cancelled. Employees can update only their own tasks; admin can update all.</p>`),
      S("Date filter", `<p>Filters tasks by creation date using store-timezone day boundaries.</p>`),
    ]),

    settings: page("Settings", "Permission-aware settings hub: permissions, activity, stores, backup and password.", "Workspace", [
      S("Access", `<p>Employees can open Settings and see pages allowed by their permissions. Permissions page requires <code>managePermissions</code>; activity requires <code>viewActivity</code>; stores requires <code>manageStore</code>; backup requires <code>manageBackup</code>; password is available to every signed-in admin/employee.</p>`),
      S("Landing", `<p>The card grid is filtered by current permissions, matching sidebar sublinks.</p>`),
    ]),

    password: page("Settings — Password", "Change the password for the currently signed-in admin or employee account using Better Auth.", "Workspace", [
      S("Access", `<p>Requires an authenticated admin or employee. It does not require a separate permission; both roles can change only their own password.</p>`),
      S("Form", `<p>Current password, new password and confirm password. New password must be at least 8 characters with uppercase, lowercase and a special character; confirm must match.</p>`),
      S("Processing", `<p><code>authClient.changePassword()</code> sends the current/new password to Better Auth with <code>revokeOtherSessions: true</code>. Better Auth verifies the current credential, updates the one-way password hash and invalidates other sessions.</p>`),
      S("Result and errors", `<p>Success clears the form and shows a toast. Wrong current password, validation failure, API failure or an unchanged password returns an error; the signed-in session remains active.</p>`),
      S("Security note", `<p>Passwords are stored as Better Auth hashes, never plaintext. The current session is retained; other sessions are signed out.</p>`),
    ]),

    permissions: page("Settings — Permissions", "Role-permission matrix with roles as columns and permissions as rows.", "Workspace", [
      S("Matrix", `<p>Admin sees roles as columns. Each cell is a toggle; save per role. There are 32 permissions covering view, manage, delete, bulk and settings actions.</p>`),
      S("Defaults", `<p>Admin all true. Employee operational access, Activity/Stores/Backup true, delete/permission management false. User none.</p>`),
      S("Enforcement", `<p>Express reads <code>RolePermission</code> for every protected route; admin is short-circuited. Backend cache is 60 seconds. Disabled permission returns 403.</p>`),
      S("Protection", `<p>Admin cannot remove its own <code>managePermissions</code>; invalid role names are rejected.</p>`),
    ]),

    activity: page("Settings — Activity Log", "Audit trail for dashboard actions, failures and system operations.", "Workspace", [
      S("Columns", `<p>When, actor, role, action, entity. Failure actions include error detail. Page/role/date filters sit at top-right.</p>`),
      S("What is logged", `<p>Successful and failed write API actions; webhook successes/failures; auto-book failures; SteadFast booking failures; stock conflicts; Woo reconcile runs; DB failures (best effort).</p>`),
      S("What is not logged", `<p>Successful GET/read requests and failures before authentication. If the DB is completely unavailable, DB failure logging cannot persist and only server console remains.</p>`),
    ]),

    stores: page("Settings — Stores", "WooCommerce/SteadFast connection settings, auto-book and connection tests.", "Workspace", [
      S("WooCommerce", `<p>Store domain, consumer key/secret, webhook secret. Secrets are masked; save/test/disconnect supported. Credentials are used server-side only.</p>`),
      S("SteadFast", `<p>API key, secret, base URL, auto-book toggle. Auto-book applies when an order becomes Processing through ERP/webhook/reconcile.</p>`),
      S("Duplicates", `<p>Seed logic uses fixed initial store id and catches unique race; duplicate Primary Store creation is prevented.</p>`),
    ]),

    backup: page("Settings — Backup", "Manual/scheduled PostgreSQL snapshots, download/restore and schedule settings.", "Workspace", [
      S("Create", `<p>Backup writes compressed JSON into <code>BackupLog.payload</code>. Requires <code>ENCRYPTION_KEY</code>. Includes operational tables, users/accounts/sessions and activity logs.</p>`),
      S("Restore", `<p>Creates a pre-restore safety backup, validates all required tables, then replaces data in a transaction. Sessions are not restored; users must log in again.</p>`),
      S("Retention", `<p>Only successful backups count for retention; old failed rows are deleted separately.</p><div class="callout warn"><div class="callout-title">Storage limitation</div><p>Backups are in the same database. A full DB/server loss also loses backups.</p></div>`),
      S("Cron", `<p><code>/api/backups/cron</code> accepts GET/POST, requires <code>CRON_SECRET</code> and uses timing-safe comparison.</p>`),
    ]),

    features: page("Features & Functionality", "Implemented capability inventory, including what is intentionally absent.", "Manual", [
      S("Implemented", `<ul><li>Auth, roles, permissions and route/API guards.</li><li>Orders list/detail/edit, status changes, assignment/activity, bulk status, resend.</li><li>Products, variations, categories, stock, product history, return restock.</li><li>Customers, fraud lookup, internal notes.</li><li>Courier booking/tracking/return/pickup/resend/reminders/scan.</li><li>Accounts, expenses, profit, settlements, reports/CSV.</li><li>Employees, attendance, tasks, settings, stores, activity, backup.</li></ul>`),
      S("Not implemented / removed", `<ul><li>Order delete (removed intentionally).</li><li>Low Stock Alerts page (removed; low-stock filter remains).</li><li>Courier Operations &amp; Logs page (removed).</li><li>Separate client role.</li><li>External-storage backup.</li><li>Atomic Woo stock relative update without a WordPress endpoint.</li></ul>`),
    ]),

    workflows: page("Business Workflows", "End-to-end process maps for the main operations.", "Manual", [
      S("Order → delivery", `<div class="flow"><span class="flow-step">Order created/edited in WooCommerce</span><span class="flow-arrow">→</span><span class="flow-step">Woo status Processing</span><span class="flow-arrow">→</span><span class="flow-step">Auto-book or manual booking</span><span class="flow-arrow">→</span><span class="flow-step">SteadFast tracking</span><span class="flow-arrow">→</span><span class="flow-step">Reconcile status to Woo</span><span class="flow-arrow">→</span><span class="flow-step">Dashboard/reports update</span></div>`),
      S("Return request → restock", `<div class="flow"><span class="flow-step">Return request (pending)</span><span class="flow-arrow">→</span><span class="flow-step">SteadFast approve/process</span><span class="flow-arrow">→</span><span class="flow-step">Parcel Return Requests state</span><span class="flow-arrow">→</span><span class="flow-step">Return completed</span><span class="flow-arrow">→</span><span class="flow-step">Barcode scan</span><span class="flow-arrow">→</span><span class="flow-step">Received log + return expense</span><span class="flow-arrow">→</span><span class="flow-step">Return Restock</span><span class="flow-arrow">→</span><span class="flow-step">Woo stock + history</span></div><p>Creating a return request does not immediately change the booking/parcel state. Pending requests are shown in Return Requests; the parcel can stay In Review or Delivery Processing until SteadFast approves. Completed returns leave the active parcel-state lists, and the return request status remains Completed.</p><p><strong>Finance:</strong> a return request alone does not reduce revenue/profit. Revenue and gross profit change only when the Woo order is cancelled/refunded; the received scan may create a Return expense that reduces net profit, and restock only restores stock.</p>`),
      S("Return request status by surface", `<div class="table-wrap"><table><thead><tr><th>Stage</th><th>Bookings page</th><th>Tracking page</th><th>Return Requests page</th></tr></thead><tbody><tr><td>1. Before request</td><td>Current parcel state: In Review / Delivery Processing / COD Processing</td><td>Delivery status (<code>in_review</code>, <code>pending</code>, <code>hold</code>, <code>delivered</code>, …); no return chip</td><td>No row</td></tr><tr><td>2. Request created (<code>pending</code>)</td><td>Unchanged — parcel stays in its current state</td><td>Current delivery status; return status empty for now</td><td>New row: Pending; Return ID + Consignment ID; Details modal shows invoice/tracking code</td></tr><tr><td>3. SteadFast approved</td><td>If SteadFast moves the parcel: Return Requests</td><td>Base delivery status (<code>cancelled</code>/<code>partial_delivered</code>) + return chip (<code>*_return_processing</code>)</td><td>Approved</td></tr><tr><td>4. Processing / rider assigned</td><td>Return Requests</td><td><code>*_return_processing</code> → <code>*_return_rider_assigned</code></td><td>Processing</td></tr><tr><td>5. Return received / completed</td><td>Leaves the active parcel-state lists</td><td>Return status <code>*_return_received</code>; base <code>cancelled</code>/<code>partial_delivered</code></td><td>Completed</td></tr><tr><td>6. Return request cancelled</td><td>Normal parcel flow continues</td><td>Normal delivery status; return status may not appear</td><td>Cancelled</td></tr></tbody></table></div><p>Bookings shows parcel state only; Tracking shows delivery + return status; Return Requests shows the return request status. SteadFast controls the exact timing of parcel-state changes.</p><p><strong>Webhook-first:</strong> the SteadFast webhook pushes status changes to <code>/api/webhooks/steadfast</code>; the reconcile cron and the 60-second status API cache are fallbacks.</p>`),
      S("Expense → profit", `<div class="flow"><span class="flow-step">Expense entry</span><span class="flow-arrow">→</span><span class="flow-step">PostgreSQL Expense</span><span class="flow-arrow">→</span><span class="flow-step">Store-timezone range sum</span><span class="flow-arrow">→</span><span class="flow-step">Gross profit − expenses</span><span class="flow-arrow">→</span><span class="flow-step">Net profit/reports</span></div><p>Expenses reduce net profit only. Cancelling/refunding the Woo order removes its sale from revenue and gross profit; a return request alone does not.</p>`),
      S("Registration → role approval", `<div class="flow"><span class="flow-step">/auth/register</span><span class="flow-arrow">→</span><span class="flow-step">Better Auth User role=user</span><span class="flow-arrow">→</span><span class="flow-step">Admin opens Employees</span><span class="flow-arrow">→</span><span class="flow-step">Role user → employee</span><span class="flow-arrow">→</span><span class="flow-step">Dashboard access</span></div><p>A user can sign in but the dashboard layout blocks non-admin/employee roles.</p>`),
      S("Simple product create & manage", `<div class="flow"><span class="flow-step">/products/new (Simple)</span><span class="flow-arrow">→</span><span class="flow-step">Price, SKU, stock &amp; image</span><span class="flow-arrow">→</span><span class="flow-step">Woo POST /products</span><span class="flow-arrow">→</span><span class="flow-step">ProductCost saved</span><span class="flow-arrow">→</span><span class="flow-step">Manage in /products/[id]</span></div><p>Edit price, SKU, stock or image anytime from the Products table or Product Detail page; stock adjustments log to Product History.</p>`),
      S("Variable product create & manage (attributes & variations)", `<div class="flow"><span class="flow-step">/products/new (Variable)</span><span class="flow-arrow">→</span><span class="flow-step">Define attributes &amp; options</span><span class="flow-arrow">→</span><span class="flow-step">Set default / per-variation price, stock, SKU &amp; image modal</span><span class="flow-arrow">→</span><span class="flow-step">Woo parent + variations/batch</span><span class="flow-arrow">→</span><span class="flow-step">Manage in /products/[id]</span></div><p>Manage parent details and attributes via <strong>Edit product</strong>; add/edit/delete individual variations, upload per-variation images, and adjust per-variation stock (In/Out) in the <strong>Variations</strong> table on <code>/products/[id]</code>.</p>`),
      S("Manual / bulk booking", `<div class="flow"><span class="flow-step">Courier booking form</span><span class="flow-arrow">→</span><span class="flow-step">Invoice claim</span><span class="flow-arrow">→</span><span class="flow-step">SteadFast extended bulk</span><span class="flow-arrow">→</span><span class="flow-step">CourierBooking booked/failed</span><span class="flow-arrow">→</span><span class="flow-step">Reconcile Woo tracking meta/status</span></div><p>Bulk supports up to 500 parcels; failed claims remain failed and retry checks by invoice before attempting again.</p>`),
      S("Resend workflow", `<div class="flow"><span class="flow-step">Load Woo order</span><span class="flow-arrow">→</span><span class="flow-step">Edit Woo billing/shipping</span><span class="flow-arrow">→</span><span class="flow-step">Resend with new invoice</span><span class="flow-arrow">→</span><span class="flow-step">New claim/consignment</span><span class="flow-arrow">→</span><span class="flow-step">Activity Log</span></div><p>This does not edit the old SteadFast parcel; it creates a new one.</p>`),
      S("Attendance workflow", `<div class="flow"><span class="flow-step">Date filter</span><span class="flow-arrow">→</span><span class="flow-step">Check in</span><span class="flow-arrow">→</span><span class="flow-step">UserAttendance</span><span class="flow-arrow">→</span><span class="flow-step">Check out</span><span class="flow-arrow">→</span><span class="flow-step">Activity Log</span></div><p>Date key follows store timezone. Admin can act for another employee; employee backend checks self.</p>`),
      S("Task workflow", `<div class="flow"><span class="flow-step">Admin assigns task</span><span class="flow-arrow">→</span><span class="flow-step">EmployeeTask</span><span class="flow-arrow">→</span><span class="flow-step">Employee updates own status</span><span class="flow-arrow">→</span><span class="flow-step">Reports performance</span></div><p>Admin-only creation; employee task updates are ownership-checked server-side.</p>`),
      S("Permission change", `<div class="flow"><span class="flow-step">Admin toggles matrix</span><span class="flow-arrow">→</span><span class="flow-step">RolePermission row</span><span class="flow-arrow">→</span><span class="flow-step">Express cache expiry</span><span class="flow-arrow">→</span><span class="flow-step">Sidebar/page/API access changes</span></div><p>Admin cannot remove its own managePermissions; invalid roles are rejected.</p>`),
      S("Store setup → auto-book", `<div class="flow"><span class="flow-step">Settings → Stores</span><span class="flow-arrow">→</span><span class="flow-step">Woo/SteadFast test</span><span class="flow-arrow">→</span><span class="flow-step">Save autoBook</span><span class="flow-arrow">→</span><span class="flow-step">Processing order</span><span class="flow-arrow">→</span><span class="flow-step">Book parcel</span></div><p>If autoBook is disabled, Processing orders are not booked automatically; manual booking still works.</p>`),
      S("Backup / restore", `<div class="flow"><span class="flow-step">Create backup</span><span class="flow-arrow">→</span><span class="flow-step">BackupLog payload</span><span class="flow-arrow">→</span><span class="flow-step">Restore request</span><span class="flow-arrow">→</span><span class="flow-step">Pre-restore safety snapshot</span><span class="flow-arrow">→</span><span class="flow-step">Validate tables</span><span class="flow-arrow">→</span><span class="flow-step">Transaction replace</span></div><p>Sessions are invalidated after restore. Same-DB storage cannot survive full database loss.</p>`),
      S("Failure recovery", `<p>Failed bookings stay failed with a claim; retry checks SteadFast by invoice. Missed Woo processing orders are recovered by the reconcile cron. Webhook/API failures create Activity Log entries.</p>`),
    ]),

    dependencies: page("Page Dependencies & Impact Analysis", "How changes on one page propagate across the ERP, database and external systems.", "Manual", [
      S("Order changes", `<p>Order status/address/price changes affect Orders, Dashboard, Accounts revenue/profit, Reports, Courier resend/booking and Woo storefront. Activity log records write actions; auto-book can run on Processing.</p>`),
      S("Product/stock changes", `<p>Product/stock changes affect Inventory lists, stock filters, Product History, Low Stock state, courier booking availability, Accounts COGS/profit and Reports. Woo is the stock source.</p>`),
      S("Customer notes", `<p>Only Customer Detail and Activity Log are affected; Woo customer data is unchanged.</p>`),
      S("Expenses", `<p>Expense create/delete changes Accounts expenses/net profit, Reports/CSV and Activity Log. It does not change Woo revenue.</p>`),
      S("Courier operations", `<p>Bookings/resends affect SteadFast and Woo metadata; received logs may create Return expenses and block duplicate restock; reconcile changes Woo status metadata.</p>`),
      S("Permissions", `<p>Permission changes affect sidebar visibility, page guards and API authorization after the backend 60-second cache expires.</p>`),
    ]),

    "data-model": page("Data & Database", "PostgreSQL models and ownership boundaries.", "Manual", [
      S("Models", `<div class="table-wrap"><table><thead><tr><th>Group</th><th>Models</th></tr></thead><tbody><tr><td>Auth</td><td>User, Session, Account, Verification, Jwks</td></tr><tr><td>Access</td><td>Role, RolePermission, Employee, Attendance, UserAttendance, EmployeeTask</td></tr><tr><td>Commerce</td><td>Expense, ProductCost, Reminder, OrderNote, StockLog, LowStockAlert, OrderAssignment, OrderActivity, CustomerNote, CourierBooking, ReceivedLog</td></tr><tr><td>Config/ops</td><td>Store, WooCommerceStore, SteadFastStore, ShopifyStore, Setting, Notification, ActivityLog, BackupLog</td></tr></tbody></table></div>`),
      S("Source of truth", `<p>WooCommerce owns orders/products/customers and stock. SteadFast owns parcel status. PostgreSQL owns ERP workflow data, assignments, notes, attendance, tasks, permissions, expenses, reminders and audit.</p>`),
      S("Data integrity", `<p>Unique claims: CourierBooking.invoice, RolePermission.role, LowStockAlert.alertKey, settings keys. Restore validates all required tables before replacement.</p>`),
      S("Auth tables in detail", `<div class="table-wrap"><table><thead><tr><th>Table</th><th>Purpose and key fields</th><th>Relationships / usage</th></tr></thead><tbody><tr><td>User</td><td>ERP identity: id, name, email, role, status, phone, department, designation, employeeCode, lastLoginAt.</td><td>Referenced by Session/Account. Role string is checked against RolePermission. Used by Employees, attendance, tasks and audit.</td></tr><tr><td>Session</td><td>Database session: token, expiry, IP/user-agent, userId.</td><td>Belongs to User; deleted on restore to invalidate old logins.</td></tr><tr><td>Account</td><td>Provider account/password hash/OAuth tokens: providerId, accountId, password, access/refresh tokens.</td><td>Belongs to User. Password is one-way hash, never plaintext.</td></tr><tr><td>Verification</td><td>Temporary verification tokens and expiry.</td><td>Auth-only; not exposed to dashboard pages.</td></tr><tr><td>Jwks</td><td>JWT signing public/private key material and algorithm metadata.</td><td>Used by the Better Auth JWT plugin/JWKS endpoint.</td></tr></tbody></table></div>`),
      S("Access-control tables", `<div class="table-wrap"><table><thead><tr><th>Table</th><th>Purpose and key fields</th><th>Relationships / usage</th></tr></thead><tbody><tr><td>RolePermission</td><td>One row per role (admin/employee/user) with 32 boolean action columns.</td><td>Read by Express requirePermission and frontend page guards. Unique role.</td></tr><tr><td>Role</td><td>Legacy/optional role record with JSON permissions.</td><td>Not the active authorization source; current RBAC uses User.role + RolePermission.</td></tr><tr><td>Employee</td><td>Legacy employee directory: name, email, phone, roleId, status.</td><td>Legacy model; active employee management uses User and EmployeeTask.</td></tr><tr><td>Attendance</td><td>Legacy employee attendance: employeeId, date, check-in/out.</td><td>Legacy; new attendance uses UserAttendance.</td></tr><tr><td>UserAttendance</td><td>Current attendance: userId, dateKey, checkIn/out, status, note.</td><td>Unique user/date; store-timezone dateKey; admin can manage another user.</td></tr><tr><td>EmployeeTask</td><td>Work task: userId, title, detail, orderId, status, dueAt, createdBy.</td><td>Assigned by admin; employee updates own status; Activity Log records changes.</td></tr></tbody></table></div>`),
      S("Commerce tables", `<div class="table-wrap"><table><thead><tr><th>Table</th><th>Purpose and key fields</th><th>Relationships / usage</th></tr></thead><tbody><tr><td>Expense</td><td>Money out: date, category, amount, payment method, reference, note, creator.</td><td>Used by Accounts/net profit; Return category is return charges; Activity Log records create/delete.</td></tr><tr><td>ProductCost</td><td>Product cost: unique productId, cost, source, note.</td><td>Used for COGS/gross profit. Missing row means cost unknown, not zero.</td></tr><tr><td>Reminder</td><td>Exchange/reschedule follow-up: type, referenceId, dueAt, status, note.</td><td>Used by Courier Reminders and Dashboard; store-timezone today filter.</td></tr><tr><td>OrderNote</td><td>Woo order note: orderId, note, createdBy.</td><td>Used by order detail notes; also creates OrderActivity.</td></tr><tr><td>StockLog</td><td>Product history: product/variation, type, quantity, before/after stock, before/after price, actor, orderId.</td><td>Created on stock/price changes; powers Product History.</td></tr><tr><td>LowStockAlert</td><td>Unique alertKey, product/variation, name, SKU, stock, threshold, status.</td><td>Upserted by stock changes; resolved when stock rises above threshold.</td></tr><tr><td>OrderAssignment</td><td>Order employee assignment: orderId, assigneeId/name, status, note.</td><td>Used in Order Details; Activity Log records add/update/remove.</td></tr><tr><td>OrderActivity</td><td>Per-order history: action, detail, actor.</td><td>Displayed in Order Details; separate from global ActivityLog.</td></tr><tr><td>CustomerNote</td><td>Internal customer note: customerKey, customerId/email/phone, note, creator.</td><td>Used on Customer Detail; staff-only.</td></tr></tbody></table></div>`),
      S("Courier and configuration tables", `<div class="table-wrap"><table><thead><tr><th>Table</th><th>Purpose and key fields</th><th>Relationships / usage</th></tr></thead><tbody><tr><td>CourierBooking</td><td>Unique invoice claim: orderId, status, consignment/tracking, error, lastStatus, lastSyncedAt.</td><td>Prevents duplicate SteadFast booking; retained failed; reconcile updates status.</td></tr><tr><td>ReceivedLog</td><td>Received scan: consignment/invoice/order, receiver, scannedBy, returnCharge, stockRestored.</td><td>Blocks duplicate received scans/restock and can create Return expense.</td></tr><tr><td>Store</td><td>Store identity, currency, timezone, active flag.</td><td>Parent of Woo/SteadFast/Shopify configuration; one active store used by backend.</td></tr><tr><td>WooCommerceStore</td><td>Woo domain/key/secret/webhook secret/status/check timestamps.</td><td>Belongs to Store; credentials used only server-side.</td></tr><tr><td>SteadFastStore</td><td>SteadFast key/secret/base URL/autoBook/status/check timestamps.</td><td>Belongs to Store; autoBook controls Processing auto-booking.</td></tr><tr><td>ShopifyStore</td><td>Legacy Shopify connection fields.</td><td>Model exists; Shopify integration is not active in the current UI.</td></tr><tr><td>Setting</td><td>Key/value configuration such as backup schedule/last run.</td><td>Used by backup scheduling.</td></tr><tr><td>Notification</td><td>Channel/target/reference/status notification record.</td><td>Data model exists; no external email/Slack UI is documented.</td></tr><tr><td>ActivityLog</td><td>Global audit: actor/id/role, action, entity/id, JSON meta, timestamp.</td><td>Success/failure logs, webhook/booking/DB failures, stock conflicts.</td></tr><tr><td>BackupLog</td><td>Compressed snapshot payload, trigger, status, size, record count, error.</td><td>Backup/download/restore/retention; same DB as primary data.</td></tr></tbody></table></div>`),
      S("Return requests", `<p>SteadFast return requests are not stored in PostgreSQL; they are read from SteadFast. <code>CourierBooking.lastStatus</code> stores the delivery status saved by reconcile, not the return request status.</p>`),
      S("Table relationships and constraints", `<ul><li>User 1→N Session/Account; deleting a user cascades credentials/sessions.</li><li>Store 1→N WooCommerceStore/SteadFastStore/ShopifyStore; child connections cascade with store deletion.</li><li>CourierBooking.invoice unique is the booking idempotency key.</li><li>RolePermission.role unique connects User.role to the permission row.</li><li>UserAttendance (userId,dateKey) unique enforces one attendance per day.</li><li>LowStockAlert.alertKey unique prevents duplicate open alerts.</li><li>ProductCost.productId unique enforces one cost per product.</li><li>Order/Product/Customer IDs are WooCommerce IDs; they are stored as numbers/strings without FK to Woo.</li></ul>`),
    ]),

    security: page("Security & Permissions", "Authentication, authorization, middleware and secret handling.", "Manual", [
      S("Authentication", `<p>Better Auth email/password + JWT plugin. Frontend session helpers are request-cached. Express verifies JWT with JWKS using <code>jose-cjs</code> and reloads the user/role from PostgreSQL.</p>`),
      S("Authorization", `<p>Global <code>requireAuth</code> + <code>requireRole("admin","employee")</code>; route-level <code>requirePermission</code>. Frontend layout/settings guards are additional, not the only layer.</p>`),
      S("Transport hardening", `<p>Express uses Helmet, CORS restricted to <code>CLIENT_URL</code>, 600-request/15-min API rate limit, JSON body limit, Zod validation and centralized error mapping.</p>`),
      S("Secrets", `<p>Woo/SteadFast credentials are server-side. Store secrets are encrypted with <code>ENCRYPTION_KEY</code>; backup requires the key. Cron uses <code>CRON_SECRET</code> with timing-safe comparison.</p>`),
      S("Known gaps", `<p>Some secrets such as Woo consumer key / SF API key are stored plaintext in DB. Activity log may contain operational error details. Stock remains absolute-write based.</p>`),
    ]),

    integrations: page("Integrations", "WooCommerce, SteadFast, WordPress media and webhook behavior.", "Manual", [
      S("WooCommerce", `<p>REST consumer key/secret. Used for orders, products, variations, categories, customers, sales reports, stock and webhooks. Base URL/key/secret come from the active store (DB) with env fallback.</p>`),
      S("SteadFast", `<p>API key/secret and base URL. Used for booking, extended bulk booking, tracking, return requests, pickup requests, police-station lookup and payouts. Payout list/detail use <code>GET /payments</code> and <code>GET /payments/{id}</code>; status synchronization runs via the reconcile cron and the SteadFast webhook. Return requests use <code>POST /create_return_request</code>, <code>GET /get_return_requests</code> and <code>GET /get_return_request/{id}</code>; statuses are pending, approved, processing, completed and cancelled. Pickup requests require <code>police_station_id</code> from <code>GET /police_stations</code> plus <code>address</code> and <code>contact_number</code>.</p>`),
      S("WooCommerce webhook", `<p>Woo sends signed <code>order.created/updated/deleted</code> events to Express <code>/api/webhooks/woo</code>. Signature is HMAC SHA-256 timing-safe. Processing triggers auto-book when enabled.</p><div class="callout warn"><div class="callout-title">Woo retry limitation</div><p>Woo core does not automatically retry the same failed delivery; after repeated failures it can disable the webhook. The ERP reconcile cron recovers missed processing auto-books.</p></div>`),
      S("SteadFast webhook", `<p>SteadFast posts parcel status events to Express <code>/api/webhooks/steadfast</code>. Express verifies the <code>X-Signature</code> header as a hex HMAC-SHA256 of the raw body using <code>STEADFAST_WEBHOOK_TOKEN</code> with timing-safe comparison. <code>Idempotency-Key</code> (or a body hash fallback) prevents duplicate processing. Delivery events update <code>CourierBooking.lastStatus</code>/tracking and Woo metadata; every event is written to Activity Log. Missing or invalid signatures return 401. This is the primary status update path; the reconcile cron and the 60-second status API cache are fallbacks.</p>`),
      S("WordPress media", `<p>Image upload goes Next Server Action → Express → WordPress media using application password. Filename and magic-byte image checks are applied.</p>`),
    ]),

    troubleshooting: page("Troubleshooting", "Common failures, likely causes and safe recovery actions.", "Manual", [
      S("Login/dashboard", `<p><strong>Redirect loop to login:</strong> check Better Auth URL/secret/cookies. <strong>Unauthorized:</strong> user role or missing permission; admin must promote/change permission. <strong>Employee cannot see users:</strong> expected without manageEmployees.</p>`),
      S("Data not showing", `<p>Check active store connection, selected date range, Woo status filter, store timezone, and whether the record is derived from Woo/SteadFast vs PostgreSQL. Reports with zero range may simply have no matching orders.</p>`),
      S("Return Requests empty", `<p>If the Return Requests page is empty, confirm the active store and SteadFast keys, then check whether the request was actually created. The page currently converts a failed <code>GET /get_return_requests</code> call into an empty list. The Dashboard <strong>Active Returns</strong> card shows N/A and the partial-data banner when that API fails, so compare both pages.</p>`),
      S("Dashboard Return Requests is 0", `<p>The Parcel States Summary row “Return Requests” counts parcels currently in SteadFast’s return state, not all return requests. A new request starts <code>pending</code> and may not change the parcel state yet. Use the Dashboard <strong>Active Returns</strong> card or Courier → Return Requests to confirm pending/approved/processing requests.</p>`),
      S("COD processing complete", `<p>Check Accounts → Settlements for a new payout row. The Courier COD Processing card only shows COD that is still unsettled. There is no automatic payout notification; the daily reconcile updates booking metadata only.</p>`),
      S("SteadFast webhook rejected", `<p>Configure the same auth token from the SteadFast webhook settings in <code>STEADFAST_WEBHOOK_TOKEN</code>. The <code>X-Signature</code> header must be the hex HMAC-SHA256 of the raw request body. Express compares it timing-safe and returns 401 on mismatch. Do not parse or re-stringify the body before verification.</p>`),
      S("Booking/resend failed", `<p>Check 11-digit phone/address, invoice uniqueness, CourierBooking failed claim, auto-book disabled, and SteadFast response. Retry is safe because failed claims are retained and status-by-invoice is checked.</p>`),
      S("Revenue/profit unchanged after cancel/return", `<p>Revenue and profit are recalculated on each page load. They change when the Woo order becomes <code>cancelled</code>/<code>refunded</code>: revenue follows Woo’s sales report, and profit excludes non-processing/completed/on-hold orders. A SteadFast return request alone does not change the Woo order status, so the sale remains in revenue/gross profit; only a Return expense reduces net profit. Return Restock only restores stock.</p>`),
      S("Restock appears already done", `<p>Return Restock excludes orders with <code>ReceivedLog.stockRestored</code>. Check Woo cancellation stock policy before forcing duplicate restoration.</p>`),
      S("Cron not running", `<p>Set <code>CRON_SECRET</code> in Vercel and local env; endpoint accepts GET/POST. Without secret both backup and reconcile return 401.</p>`),
      S("Backup/restore", `<p>Requires <code>ENCRYPTION_KEY</code>. Restore reject incomplete snapshots before deleting data and creates a safety backup. Same-DB backup cannot survive full database loss.</p>`),
    ]),

    faq: page("FAQ", "Answers about frontend behavior, backend processing, database records, external APIs, workflows and recovery.", "Manual", [
      S("Frontend", `<div class="faq-item"><button type="button" class="faq-question"><span>Why did a page show old data after an action?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Most dashboard pages are server-rendered. A mutation triggers a Server Action and then revalidation/refresh. If the external API is delayed or revalidation is skipped, the form may close but the table can remain stale until Refresh is used.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Are filters and pagination client-side?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>No. Orders, products, customers, employees, courier, activity, history and reports put search/filter/sort/page state in URL params; the server passes them to Express, which performs the query.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why does a button show a toast but the page stays open?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Mutation errors are shown as toasts instead of redirecting the whole page. Read failures can redirect to login/unauthorized. A 403 on a Server Action means the backend permission check denied the action.</p></div></div></div>`),
      S("Backend", `<div class="faq-item"><button type="button" class="faq-question"><span>How does the backend know the current user?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>The frontend obtains a Better Auth JWT and sends it with every protected backend request. Express verifies the JWT via JWKS, then loads the active user and role from PostgreSQL.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Where are business calculations performed?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>In Express services, not in client components. Profit, COGS, receipt totals, stock conflict checks, booking claims and report statistics are server-side.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why did an API return 500?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Unexpected server errors return a generic 500 while the actual error is logged server-side. Prisma P2002/P2025 are mapped to 409/404. Check Activity Log for failed write actions and DB failure entries.</p></div></div></div>`),
      S("Database", `<div class="faq-item"><button type="button" class="faq-question"><span>Which data is stored in PostgreSQL?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Auth/session, permissions, employees/attendance/tasks, expenses, product costs, reminders, order notes/assignments/activity, customer notes, courier claims/received logs, settings, activity logs and backups. Orders/products/customers remain WooCommerce-owned.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why can a stock adjustment be logged but Woo stock differ?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Woo REST only supports absolute stock writes. ERP adjustments are serialized and verified, but a concurrent live order can change stock between read and write. The ERP records a <code>stock_conflict</code>; it cannot fully prevent oversell without a relative-stock endpoint.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why is an order not deleted?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Order delete was intentionally removed from UI, action and API. Use Woo status cancelled/refunded or edit the order instead.</p></div></div></div>`),
      S("External APIs", `<div class="faq-item"><button type="button" class="faq-question"><span>Which system is the source of truth?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>WooCommerce owns orders, products, customers, stock and sales. SteadFast owns parcel tracking/status. PostgreSQL owns ERP workflow and audit data. The ERP never replaces missing external values with mock data.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Does WooCommerce retry a failed webhook?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Woo core does not automatically retry the same failed delivery; repeated failures can disable the webhook. The ERP reconcile cron recovers missed Processing auto-books and SteadFast status updates.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why is a SteadFast value blank?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>If SteadFast does not expose the value (for example rider name/phone or some history), the ERP shows it as unavailable instead of inventing it.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>How are Woo/SteadFast failures recorded?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Failed writes, webhook failures, auto-book failures and SteadFast booking failures create Activity Log entries; booking claims keep a failed state for safe retry.</p></div></div></div>`),
      S("Webhooks", `<div class="faq-item"><button type="button" class="faq-question"><span>How are SteadFast webhooks verified?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Express verifies the <code>X-Signature</code> header as a hex HMAC-SHA256 of the raw body using <code>STEADFAST_WEBHOOK_TOKEN</code>, then deduplicates with <code>Idempotency-Key</code> (or a body hash). Delivery events update the courier claim and Woo metadata; every event is logged.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Does SteadFast retry webhooks?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>SteadFast may retry; the idempotency key/body hash prevents duplicate processing. The reconcile cron remains a fallback for missed delivery status updates.</p></div></div></div>`),
      S("Orders, courier & finance", `<div class="faq-item"><button type="button" class="faq-question"><span>When does auto-book run?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Only when the order becomes <code>processing</code>, the active SteadFast store has Auto-book enabled, phone/address validation passes and no booking claim already exists.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why was a booking rejected as duplicate?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p><code>CourierBooking.invoice</code> is unique. A pending claim means booking is in progress; a booked claim means do not book again. Stale pending claims are recovered by status-by-invoice check.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why are order status emails not reaching customers? Where should SMTP be configured?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>The ERP does not send order emails directly; WooCommerce sends status and customer-note emails whenever the ERP updates an order status or posts a customer note. Configure SMTP in WordPress (e.g. WP Mail SMTP or FluentSMTP), verify templates are enabled under <strong>WooCommerce → Settings → Emails</strong>, and ensure the order has a valid <code>billing.email</code>. Setting SMTP in WordPress covers both storefront and ERP updates without duplicate emails.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Can an in_review or booked SteadFast parcel be edited or deleted from the ERP?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>No. SteadFast&apos;s public Merchant API (<code>portal.packzy.com/api/v1</code>) does not expose edit, update, cancel, or delete parcel endpoints, even though those buttons appear in SteadFast&apos;s web panel. To modify or delete an already-booked parcel, do it manually in the SteadFast Merchant Dashboard.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>When should Order Edit &amp; Resend (/courier/manage) be used?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>It works for any WooCommerce Order ID regardless of status—typically when a parcel is returned/cancelled, a prior booking failed, or customer phone/address/COD details need correction before re-dispatch. Saving updates the WooCommerce order, and <strong>Resend</strong> creates a new SteadFast consignment with a <code>-R-</code> invoice suffix. If the previous parcel is still <code>in_review</code> or <code>pending</code>, delete/cancel it manually in SteadFast first to avoid duplicate parcels.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why can Return Restock say already restocked?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>ReceivedLog <code>stockRestored</code> marks completed restoration. Already-restocked orders are excluded to prevent double stock. Woo may also restore stock on cancellation depending on store settings.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why do revenue and net profit differ?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Revenue is Woo sales. Net profit subtracts COGS and PostgreSQL expenses. Profit aggregation only includes processing/completed/on-hold orders and excludes products with missing cost from costed revenue.</p></div></div></div>`),
      S("Returns & COD", `<div class="faq-item"><button type="button" class="faq-question"><span>Where does a return request appear after creation?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>In Courier → Return Requests with status <code>pending</code>. The Dashboard <strong>Active Returns</strong> metric also counts pending, approved and processing requests. The parcel itself stays in its current parcel state until SteadFast approves/processes the return.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why does the Dashboard show Return Requests 0 while a request exists?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>The Parcel States row counts parcels in SteadFast’s <code>return_requests</code> state, not all return requests. Pending requests are counted in <strong>Active Returns</strong>. Check Return Requests for the request status.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Which booking status is shown while a return is active?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>The return request and the booking/parcel state are separate. Creating a request does not change the booking state. After approval/processing the parcel can show as <strong>Return Requests</strong> in All Bookings; after completion it leaves the active list. SteadFast has no separate documented “returned” delivery status.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>How does the admin know COD processing is complete?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>A payout row in Accounts → Settlements is the definitive signal. The Courier COD Processing card shows what is still unsettled. No automatic payout notification is currently implemented.</p></div></div></div>`),
      S("Revenue, profit & returns", `<div class="faq-item"><button type="button" class="faq-question"><span>Are revenue and profit recalculated after an order is cancelled?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Yes. Both are recalculated on every page load. Revenue follows WooCommerce’s sales report; profit counts only processing/completed/on-hold orders, so cancelled/refunded/failed orders drop out of COGS and gross profit.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Does a return request reduce revenue or profit?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Not by itself. A SteadFast return request does not change the Woo order status, so the sale stays in revenue/gross profit. Revenue/profit drop only when the Woo order is cancelled/refunded. A positive return charge is a Return expense that reduces net profit.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Does Return Restock change revenue or profit?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>No. Return Restock only increases Woo stock and writes Product History. The candidate list only includes cancelled orders, so revenue/profit have already dropped when the order was cancelled. Do not expense the product amount again if the order is refunded.</p></div></div></div>`),
      S("Security, backup & cron", `<div class="faq-item"><button type="button" class="faq-question"><span>Why did login succeed but Dashboard show Unauthorized?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>New registrations have role <code>user</code>. Dashboard layout requires admin/employee. An admin must promote the account in Employees.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why can an employee not open Permissions?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Employee defaults have <code>managePermissions=false</code>. The page and Express API both enforce the permission; manual API calls also return 403.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Why does cron return 401?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>Set the same <code>CRON_SECRET</code> in local and Vercel environments. Cron endpoints use timing-safe comparison and do not accept ENCRYPTION_KEY as a substitute.</p></div></div></div><div class="faq-item"><button type="button" class="faq-question"><span>Is backup safe for total DB loss?</span><span class="faq-icon">+</span></button><div class="faq-answer"><div><p>No. Restore has a pre-restore safety snapshot and validates the full table set, but backup payload is stored in the same PostgreSQL database. Total DB/server loss also loses the backup.</p></div></div></div>`),
    ]),

    glossary: page("Glossary", "Terms used throughout this manual.", "Manual", [
      S("Terms", `<div class="table-wrap"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td>Source of truth</td><td>System that owns the authoritative record.</td></tr><tr><td>Server Action</td><td>Next.js server mutation called directly from a client component.</td></tr><tr><td>RBAC</td><td>Role-based access control using RolePermission.</td></tr><tr><td>JWT/JWKS</td><td>Signed session token and public-key verification.</td></tr><tr><td>CourierBooking claim</td><td>Unique invoice reservation preventing duplicate SteadFast booking.</td></tr><tr><td>Gross/Net profit</td><td>Gross = costed revenue − COGS; net = gross − expenses.</td></tr><tr><td>Received log</td><td>Parcel receipt record that can create a Return expense and block duplicate restock.</td></tr><tr><td>Reconcile</td><td>Cron job that recovers missed Woo processing bookings and SteadFast status changes.</td></tr><tr><td>Stock conflict</td><td>Post-write stock differs from expected value; logged for review.</td></tr></tbody></table></div>`),
      S("Courier & return terms", `<div class="table-wrap"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td>Parcel state</td><td>Live SteadFast pipeline category: In Review, Delivery Processing, COD Processing or Return Requests.</td></tr><tr><td>Return request status</td><td>Separate SteadFast lifecycle: pending, approved, processing, completed or cancelled.</td></tr><tr><td>Active Returns</td><td>Dashboard metric counting pending, approved and processing return requests on the latest <code>/get_return_requests</code> page.</td></tr><tr><td>COD processing</td><td>Delivered parcels whose COD is not settled yet. A payout in Settlements is the completion proof.</td></tr><tr><td>Payout</td><td>SteadFast settlement of COD for a group of consignments; not a courier charge.</td></tr><tr><td>Return state</td><td>SteadFast parcel state for returns that have been approved/processed; pending requests may not be in this state yet.</td></tr></tbody></table></div>`),
      S("Finance & return terms", `<div class="table-wrap"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td>Revenue</td><td>WooCommerce sales report total for the selected range; recalculated on each load, not stored in the ERP.</td></tr><tr><td>COGS</td><td>Sold quantity × product cost. Orders outside processing/completed/on-hold are excluded.</td></tr><tr><td>Gross / net profit</td><td>Gross = costed revenue − COGS; net = gross − expenses (including Return charges).</td></tr><tr><td>Return charge</td><td>Return-category expense from the received scan; reduces net profit, not revenue.</td></tr><tr><td>Cancel/refund impact</td><td>Cancelled/refunded orders drop out of revenue/profit; a return request alone does not.</td></tr><tr><td>Restock</td><td>Stock-in for a cancelled order; does not change revenue or profit.</td></tr></tbody></table></div>`),
    ]),

    coverage: page("Coverage & Accuracy Report", "Checklist of every actual ERP page and its documentation status.", "Manual", [
      S("Coverage checklist", `<div class="table-wrap"><table><thead><tr><th>Area</th><th>Pages documented</th><th>Status</th></tr></thead><tbody><tr><td>Start</td><td>Overview, Getting Started, Auth</td><td>Documented</td></tr><tr><td>Overview</td><td>Dashboard</td><td>Documented</td></tr><tr><td>Orders</td><td>All, 7 status views</td><td>Documented</td></tr><tr><td>Inventory</td><td>All, Add, Categories, Add Category, In/Low/Out, Return Restock, Product History</td><td>Documented</td></tr><tr><td>Customers</td><td>All, Repeat, Cancellations, Single, Detail</td><td>Documented</td></tr><tr><td>Courier</td><td>All Bookings, Add, Tracking, Returns, Pickups, Manage/Resend, Reminders, Scan</td><td>Documented</td></tr><tr><td>Accounts</td><td>Overview, Revenue, Profit, Settlements, Expenses</td><td>Documented</td></tr><tr><td>Reports</td><td>Reports/CSV</td><td>Documented</td></tr><tr><td>Employees</td><td>All, Attendance, Tasks</td><td>Documented</td></tr><tr><td>Settings</td><td>Overview, Permissions, Activity, Stores, Backup, Password</td><td>Documented</td></tr><tr><td>Reference</td><td>Features, Workflows, Dependencies, Data, Security, Integrations, Troubleshooting, FAQ, Glossary</td><td>Documented</td></tr></tbody></table></div>`),
      S("Accuracy notes", `<ul><li>Statuses reflect the actual code, including known limitations.</li><li>No fake external API capability is documented.</li><li>Removed pages/features are explicitly marked removed.</li><li>External live writes were not destructively tested; reads and configured connections were verified.</li></ul>`),
    ]),
  },
};
