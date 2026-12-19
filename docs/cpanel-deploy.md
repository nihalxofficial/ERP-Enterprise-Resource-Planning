# cPanel Deployment Guide — Next.js Frontend + Express/Prisma Backend

A complete, copy-paste guide for deploying and testing the ERP frontend
(Next.js) and backend (Express + Prisma 7) on cPanel with CloudLinux,
LiteSpeed/`lsnode`, and Node.js 22.

The guide is written for first-time deployment, manual verification from the
cPanel Terminal, and routine redeploys. Only the values in
[Guide values](#guide-values) need to be changed for another project.

---

<a id="contents"></a>
## Contents

| # | Topic | What it covers |
|---|---|---|
| 1 | [Guide values](#guide-values) | Paths, domains, and reusable terminal variables |
| 2 | [Project requirements](#project-requirements) | Required files and startup behavior |
| 3 | [DNS and SSL](#dns-ssl) | Subdomains, A records, Namecheap/Cloudflare, AutoSSL |
| 4 | [Clone repositories](#clone-repositories) | Fresh git clone into cPanel paths |
| 5 | [Create Node.js apps](#create-node-apps) | Backend and frontend app settings |
| 6 | [Environment variables](#environment-variables) | Required and optional env vars |
| 7 | [Backend first deploy](#backend-first-deploy) | Install, Prisma 7, build, restart, health check |
| 8 | [Frontend first deploy](#frontend-first-deploy) | Install deps, local Webpack build, upload `.next` |
| 9 | [Test backend from cPanel Terminal](#test-backend-terminal) | Run Express manually, check env, curl health, logs |
| 10 | [Test frontend from cPanel Terminal](#test-frontend-terminal) | Run Next.js manually, load pages, logs |
| 11 | [After first deploy](#after-first-deploy) | Stores, webhooks, notifications, CORS |
| 12 | [Redeploy after code changes](#redeploy) | Backend code/deps/schema, frontend build, env changes |
| 13 | [Troubleshooting](#troubleshooting) | DNS, 404, chunks, Prisma, 500/503, login/API errors |
| 14 | [Checklists](#checklists) | First deploy and every redeploy checklists |

---

<a id="guide-values"></a>
## 1) Guide values

Paste this once in the **cPanel Terminal**. Change the values for another
project.

```bash
export BACKEND_DIR="$HOME/repositories/ERP-Backend"
export BACKEND_VENV="$HOME/nodevenv/repositories/ERP-Backend/22/bin/activate"

export FRONTEND_DIR="$HOME/repositories/ERP-Frontend"
export FRONTEND_VENV="$HOME/nodevenv/repositories/ERP-Frontend/22/bin/activate"

export API_DOMAIN="api.innerxbd.com"
export APP_DOMAIN="erp.innerxbd.com"
```

Verify the paths after creating the Node.js apps:

```bash
ls -la "$HOME/repositories"
ls "$HOME/nodevenv/repositories/"
```

Each virtualenv path must match the application root directory. If the
application root is `repositories/ERP-Backend`, the virtualenv is normally
`$HOME/nodevenv/repositories/ERP-Backend/22/bin/activate`.

Local frontend project path (PowerShell): `C:\Users\MY PC\Next.js\Erp\erp`

Back to [Contents](#contents).

---

<a id="project-requirements"></a>
## 2) Project requirements

### Backend

- `package.json` entry: `"main": "dist/server.js"`
- Node.js engine: `22.x`
- Server listens on the hosting port without converting it to a number:

```ts
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`ERP server listening on ${port}`));
```

- Prisma version must be **7.x**. Never run bare `npx prisma` on cPanel; it can
  download Prisma 8 and fail. Always use `./node_modules/.bin/prisma`.

### Frontend

- `package.json` engine: `22.x`
- Startup file: `server.js`, with `dir: __dirname` passed to `next(...)` so the
  build is always resolved from the application root.
- Production builds are created **locally** with Webpack and uploaded as a
  `.next` archive. The frontend is not built on cPanel.
- Do not run `next dev` between `next build` and zipping `.next`; Next 16 keeps
  dev output in `.next/dev` and can leave the uploaded build without
  `BUILD_ID`, `static`, or `server`.

Back to [Contents](#contents).

---

<a id="dns-ssl"></a>
## 3) DNS and SSL

1. cPanel → **Domains** → create both subdomains first, even if DNS is managed
   outside cPanel:
   - `api.innerxbd.com` for the backend
   - `erp.innerxbd.com` for the frontend
2. Get the server IP:

```bash
hostname -I
```

3. Add DNS **A records** for `api` and `erp` pointing to that IP.

### Where to add the A records

- If the domain uses **cPanel DNS** (nameservers are the hosting nameservers):
  cPanel → **Zone Editor** → add `A` records.
- If the domain uses **Namecheap DNS** (nameservers are
  `dns1.registrar-servers.com` / `dns2.registrar-servers.com`):
  Namecheap → **Domain List** → domain → **Manage** → **Advanced DNS** → add
  A records for host `api` and `erp`.
- If the domain uses **Cloudflare**: add the A records in Cloudflare and set
  them to **DNS only / grey cloud** until AutoSSL finishes.

Check nameservers from any terminal:

```bash
nslookup -type=ns innerxbd.com 8.8.8.8
```

Check that the new records resolve:

```bash
nslookup api.innerxbd.com 8.8.8.8
nslookup erp.innerxbd.com 8.8.8.8
```

If `curl` says `Could not resolve host`, DNS is not ready yet. cPanel's Zone
Editor cannot fix a domain whose DNS is managed at Namecheap or Cloudflare.

4. cPanel → **SSL/TLS Status** → **Run AutoSSL** after DNS resolves.

Back to [Contents](#contents).

---

<a id="clone-repositories"></a>
## 4) Clone repositories

```bash
mkdir -p "$HOME/repositories"
cd "$HOME/repositories"

git clone https://github.com/nihalxofficial/ERP-Server.git ERP-Backend
git clone https://github.com/nihalxofficial/ERP-Enterprise-Resource-Planning.git ERP-Frontend
```

The directory names must match the values in
[Guide values](#guide-values) so the virtualenv and Node.js app paths line up.

Back to [Contents](#contents).

---

<a id="create-node-apps"></a>
## 5) Create Node.js apps

cPanel → **Setup Node.js App → Create Application**.

| Setting | Backend app | Frontend app |
|---|---|---|
| Node.js version | `22` | `22` |
| Application mode | `Production` | `Production` |
| `NODE_ENV` value | Enabled / `Production` | Enabled / `Production` |
| Application root | `repositories/ERP-Backend` | `repositories/ERP-Frontend` |
| Application URL | `api.innerxbd.com` (new API subdomain) | `erp.innerxbd.com` (new app subdomain) |
| Application startup file | `dist/server.js` | `server.js` |

Notes:

- Only **one** Node.js app per domain. Delete duplicate mappings if a domain
  returns 404.
- `Application mode = Production` sets `NODE_ENV=production`. Development mode
  does not prevent the domain from resolving, but it changes runtime behavior
  and logging and should not be used for deployment.
- If cPanel refuses `dist/server.js` because it does not exist yet, create the
  placeholder before saving the app:

```bash
mkdir -p "$BACKEND_DIR/dist"
touch "$BACKEND_DIR/dist/server.js"
```

The real build replaces that placeholder in [Backend first deploy](#backend-first-deploy).

Back to [Contents](#contents).

---

<a id="environment-variables"></a>
## 6) Environment variables

Set these in **Setup Node.js App → Environment variables**, then restart the
app after any change.

### Backend (required)

| Name | Example / note |
|---|---|
| `DB_PROVIDER` | `postgresql` |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/dbname?schema=public` |
| `ENCRYPTION_KEY` | 64-char hex; encrypts store secrets and backup payloads |
| `CRON_SECRET` | strong random secret; must match the frontend value |
| `CLIENT_URL` | `https://erp.innerxbd.com` (exact frontend origin for CORS) |
| `TZ` | `Asia/Dhaka` (optional but recommended) |

### Backend (optional fallbacks only)

`WOOCOMMERCE_*`, `STEADFAST_*`, `RECONCILE_INTERVAL_MINUTES`,
`STEADFAST_PICKUP_ADDRESS_ID`.

Integrations are database-first and can run with no integration env at all.
Save WooCommerce and SteadFast credentials, webhook secrets/tokens, and the
SteadFast **Pickup address ID** in **Settings → Stores**. `ENCRYPTION_KEY`
must stay in the environment because it decrypts those DB secrets and backups.

**Reusing the existing database:** keep the same `DATABASE_URL` and the same
`ENCRYPTION_KEY`. Changing `ENCRYPTION_KEY` makes existing encrypted store
secrets and backups unreadable.

**Using a new empty database:** create a new PostgreSQL database/user, use a
new `DATABASE_URL`, generate a new `ENCRYPTION_KEY` with
`openssl rand -hex 32`, then run `prisma db push` as shown in
[Backend first deploy](#backend-first-deploy).

### Frontend (required)

| Name | Example / note |
|---|---|
| `ERP_SERVER_URL` | `https://api.innerxbd.com` (no trailing slash) |
| `BETTER_AUTH_URL` | `https://erp.innerxbd.com` (exact frontend origin) |
| `BETTER_AUTH_SECRET` | existing auth secret; keep stable |
| `DATABASE_URL` | same PostgreSQL URL used by auth |
| `CRON_SECRET` | same value as backend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | password-reset email |
| `TZ` | `Asia/Dhaka` (optional) |

Do not commit `.env`, `.env.local`, `.next`, `node_modules`, or zip files.

Back to [Contents](#contents).

---

<a id="backend-first-deploy"></a>
## 7) Backend first deploy

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

# cPanel sets NODE_ENV=production, so dev dependencies such as TypeScript and
# the Prisma CLI are skipped unless --include=dev is passed.
npm install --include=dev --ignore-scripts
```

Verify Prisma 7 and generate the client:

```bash
./node_modules/.bin/prisma --version   # must print 7.x
./node_modules/.bin/prisma generate
```

Database schema:

```bash
# First deploy with a new database only. Back up first.
./node_modules/.bin/prisma db push
```

- **Same existing database:** usually no `db push` is needed. To verify, run
  `./node_modules/.bin/prisma db push`. If it says `already in sync`, stop
  there. If it shows a destructive warning, press `Ctrl+C` and do not proceed.
- **New database:** `db push` creates the tables, but the database starts empty.

Build and prepare the app:

```bash
npm run build
ls -l dist/server.js
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel → **Setup Node.js App → backend app → Stop → Start/Restart**.
`touch tmp/restart.txt` alone is not enough under LiteSpeed `lsnode`.

Verify through the public domain:

```bash
curl -i "https://$API_DOMAIN/api/health"
```

Expected JSON: `{"success":true,"message":"OK"}`. An HTML 404 page means the
request never reached Express; see [Troubleshooting](#troubleshooting).

For direct terminal testing and log inspection, see
[Test backend from cPanel Terminal](#test-backend-terminal).

Back to [Contents](#contents).

---

<a id="frontend-first-deploy"></a>
## 8) Frontend first deploy

### 8.1 Install dependencies on cPanel

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

npm install --include=dev --ignore-scripts
```

### 8.2 Build locally with Webpack

On the local PC (PowerShell):

```powershell
cd "C:\Users\MY PC\Next.js\Erp\erp"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

Why `--webpack`: Turbopack can hit cPanel symlink/thread limits (`EAGAIN`).

### 8.3 Upload `.next` to cPanel

In cPanel **File Manager** → `$FRONTEND_DIR`:

1. If an old `.next` exists, delete it completely.
2. Upload `next.zip`.
3. Extract it in the application root.

Then in cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

chmod -R u+rwX,go+rX .next
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel → **Setup Node.js App → frontend app → Stop → Start/Restart**.

Important LiteSpeed notes:

- Always **Stop** the app before replacing `.next`, then **Start** it after.
- Never extract a new build over a running app; old HTML keeps referencing old
  hashed chunks and causes `ChunkLoadError` or 500 responses.
- Keep the previous working app/domain alive until the new deployment passes
  verification.

Verify:

```bash
curl -I "https://$APP_DOMAIN"
```

For direct terminal testing see
[Test frontend from cPanel Terminal](#test-frontend-terminal).

Back to [Contents](#contents).

---

<a id="test-backend-terminal"></a>
## 9) Test backend from cPanel Terminal

Use this when the public domain is not resolving yet, or when you need to see
startup errors directly. Do this on a **separate cPanel Terminal tab**; keep the
Node.js app stopped only if the manual test uses the same port.

### 9.1 Check files and environment

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

node -v
ls -l dist/server.js
```

cPanel Node.js environment variables are not always exported into an
interactive terminal. Check whether they are present:

```bash
echo "DB:${DATABASE_URL:+set}"
echo "ENC:${ENCRYPTION_KEY:+set}"
echo "CRON:${CRON_SECRET:+set}"
echo "CLIENT:${CLIENT_URL:+set}"
```

If any value is missing, export the same values configured in the cPanel app
for this test only:

```bash
export DB_PROVIDER=postgresql
export DATABASE_URL="postgresql://user:pass@localhost:5432/dbname?schema=public"
export ENCRYPTION_KEY="<64-char hex>"
export CRON_SECRET="<same as frontend>"
export CLIENT_URL="https://erp.innerxbd.com"
export TZ=Asia/Dhaka
```

### 9.2 Run Express in the foreground

```bash
node dist/server.js
```

Expected startup output:

```text
ERP server listening on 5000
```

On a healthy app the reconcile poller also logs shortly after boot:

```text
Reconcile: { steadfast: { ... }, orders: { ... } }
```

If an error appears here (missing env, database connection, Prisma client), it
is the root cause of the public 500/503.

### 9.3 Test from a second terminal

Use the port printed by the server (or `PORT` from the cPanel app):

```bash
curl -i http://127.0.0.1:5000/api/health
```

If the cPanel-assigned port is different, replace `5000`.

Test the LiteSpeed host mapping without DNS:

```bash
curl -i -H "Host: api.innerxbd.com" http://127.0.0.1/api/health
```

If SSL is already issued, test the HTTPS mapping with the server IP:

```bash
curl -k -i --resolve api.innerxbd.com:443:<server-ip> https://api.innerxbd.com/api/health
```

### 9.4 Check logs

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
```

### 9.5 Stop the manual test and restart the app

Press `Ctrl+C` in the terminal running `node dist/server.js`, then in cPanel go
to **Setup Node.js App → backend app → Stop → Start/Restart**.

Do not leave the manual foreground server running while also starting the app
from cPanel; both may compete for the same port.

Back to [Contents](#contents).

---

<a id="test-frontend-terminal"></a>
## 10) Test frontend from cPanel Terminal

Use this to verify that the uploaded `.next` build, environment variables, and
Node dependencies are valid before the public domain is ready.

### 10.1 Check build and environment

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

node -v
ls -la .next/BUILD_ID
```

If `.next/BUILD_ID` is missing, the zip was not extracted correctly or the
local build was created with `next dev`.

Check environment presence:

```bash
echo "SERVER:${ERP_SERVER_URL:+set}"
echo "AUTH:${BETTER_AUTH_URL:+set}"
echo "DB:${DATABASE_URL:+set}"
```

If missing, export the cPanel app values for this test only:

```bash
export ERP_SERVER_URL="https://api.innerxbd.com"
export BETTER_AUTH_URL="https://erp.innerxbd.com"
export BETTER_AUTH_SECRET="<same stable secret>"
export DATABASE_URL="postgresql://user:pass@localhost:5432/dbname?schema=public"
export CRON_SECRET="<same as backend>"
export TZ=Asia/Dhaka
```

### 10.2 Run Next.js in the foreground

```bash
HOSTNAME=127.0.0.1 PORT=3000 node server.js
```

Expected output:

```text
> Ready on http://127.0.0.1:3000
```

If port `3000` is busy, use another free port such as `3001`.

### 10.3 Test from a second terminal

```bash
curl -I http://127.0.0.1:3000/
curl -I http://127.0.0.1:3000/auth/login
```

Both should return a valid HTTP response instead of a connection error or 500.

If the backend domain is not resolving yet and you want to test a login flow
temporarily:

```bash
export ERP_SERVER_URL="http://127.0.0.1:5000"
```

Restart the foreground frontend after changing the variable, and switch back to
`https://api.innerxbd.com` for production.

LiteSpeed host mapping without DNS:

```bash
curl -i -H "Host: erp.innerxbd.com" http://127.0.0.1/auth/login
```

### 10.4 Check logs

```bash
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

### 10.5 Stop the manual test and restart the app

Press `Ctrl+C`, then use cPanel **Setup Node.js App → frontend app → Stop →
Start/Restart**.

Common manual-test errors:

- `Could not find a production build in the '.next' directory` → upload and
  extract a fresh local `.next` build.
- `Cannot find module ...` → run
  `npm install --include=dev --ignore-scripts` in `$FRONTEND_DIR`.
- Login page loads but API calls fail → check `ERP_SERVER_URL`, backend
  `CLIENT_URL`, and whether the backend domain resolves.

Back to [Contents](#contents).

---

<a id="after-first-deploy"></a>
## 11) After first deploy

1. Log in as admin → **Settings → Stores**.
2. WooCommerce card: URL, Consumer Key, Consumer Secret, **Webhook Secret** →
   **Save & Connect** → **Test / Ping**.
3. SteadFast card: API Key, Secret Key, **Webhook Token**, Base URL, auto-book,
   **Pickup address ID** → **Save & Connect** → **Test / Ping**.
4. Set webhook URLs in the provider panels:

```text
WooCommerce:  https://api.innerxbd.com/api/webhooks/woo
SteadFast:    https://api.innerxbd.com/api/webhooks/steadfast
```

5. Verify that changing an order status in Woo updates the ERP and creates a
   notification within 5 seconds, and that a SteadFast status change updates the
   courier status and notification.
6. Confirm the backup schedule time under **Settings → Backup**. The default is
   `00:00` midnight in `Asia/Dhaka`.

Back to [Contents](#contents).

---

<a id="redeploy"></a>
## 12) Redeploy after code changes

Always push from the local machine first, then update on cPanel. Never clone
again for routine updates.

### 12.1 Backend code changed (no dependency or schema change)

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

Restart the backend app in cPanel if needed, then verify:

```bash
curl -i "https://$API_DOMAIN/api/health"
```

### 12.2 Backend dependencies changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm install --include=dev --ignore-scripts
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

### 12.3 Backend Prisma schema changed

The generated Prisma client is gitignored, so regenerate it after every schema
change.

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm install --include=dev --ignore-scripts

./node_modules/.bin/prisma generate
./node_modules/.bin/prisma db push     # back up the database first

npm run build
mkdir -p tmp && touch tmp/restart.txt
```

For production changes prefer a reviewed migration
(`./node_modules/.bin/prisma migrate deploy`) when the project has a migrations
folder.

### 12.4 Frontend changed

Local PowerShell:

```powershell
cd "C:\Users\MY PC\Next.js\Erp\erp"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

cPanel File Manager: **Stop the app**, delete old `.next`, upload `next.zip`,
extract it.

cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

git pull
chmod -R u+rwX,go+rX .next
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

Then **Stop → Start/Restart** in cPanel and purge Cloudflare/browser cache if
one is used.

If `package.json` changed:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
```

### 12.5 Only environment or settings changed

- Integration credentials/tokens: **Settings → Stores** → Save & Connect → Test.
- cPanel env vars: update in **Setup Node.js App → Environment variables**, then
  **Restart** the app. No rebuild or `git pull` is required.
- Frontend API target changed: update `ERP_SERVER_URL` and restart the frontend;
  update backend `CLIENT_URL` if the frontend origin changed.

Back to [Contents](#contents).

---

<a id="troubleshooting"></a>
## 13) Troubleshooting

### `Could not resolve host`

DNS is not resolving before any request reaches the app.

1. Get the server IP on cPanel: `hostname -I`.
2. Check the domain nameservers: `nslookup -type=ns innerxbd.com 8.8.8.8`.
3. Add A records at the provider that controls the nameservers:
   - cPanel nameservers → cPanel **Zone Editor**
   - Namecheap nameservers → Namecheap **Advanced DNS**
   - Cloudflare → Cloudflare DNS (grey cloud until SSL is ready)
4. Verify: `nslookup api.innerxbd.com 8.8.8.8` and
   `nslookup erp.innerxbd.com 8.8.8.8`.
5. Make sure the subdomains also exist in cPanel → **Domains**, otherwise the
   Node app has no document root/mapping.

### HTML 404 from LiteSpeed (not JSON)

The request never reached Express.

1. Run the backend manually from
   [Test backend from cPanel Terminal](#test-backend-terminal) and confirm it
   prints the listening line.
2. Confirm `dist/server.js` exists and is fresh: `ls -l dist/server.js`.
3. Check cPanel → **Setup Node.js App** has exactly one app for the domain.
4. Inspect the document-root mapping:

```bash
cat "$HOME/api.innerxbd.com/.htaccess"
```

It should reference the application root and startup file `dist/server.js`.

5. Test the origin directly:

```bash
curl -i -H "Host: api.innerxbd.com" http://127.0.0.1/api/health
```

### Frontend CSS/Tailwind missing or chunk 404/500

Likely an old HTML build is being served against a new `.next` directory.

```bash
cat "$FRONTEND_DIR/.next/BUILD_ID"
ls "$FRONTEND_DIR/.next/static/css" "$FRONTEND_DIR/.next/static/chunks/app"
curl -s "https://$APP_DOMAIN/auth/login" | grep -o 'css/[a-z0-9]*\.css'
```

- File referenced in HTML is missing on disk → incomplete upload or old
  process. Stop app, delete `.next`, extract a fresh zip, start app.
- `x-nextjs-cache: HIT/STALE` on old HTML → restart app and purge cache.
- Verify `server.js` passes `dir: __dirname` to `next(...)`.

### `prisma generate` fails or mentions Prisma 8

Use the project-local CLI only:

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
npm install --include=dev --ignore-scripts
./node_modules/.bin/prisma --version   # must be 7.x
./node_modules/.bin/prisma generate
```

### `Cannot find module 'qrcode'` (frontend)

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
mkdir -p tmp && touch tmp/restart.txt
```

### 500 or 503 after deploy

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

Common causes: missing `DATABASE_URL`, `ENCRYPTION_KEY`, `BETTER_AUTH_SECRET`,
or `ERP_SERVER_URL`; database schema not synced; app not restarted after build.

### `.next` permission errors after extracting a Windows zip

```bash
chmod -R u+rwX,go+rX "$FRONTEND_DIR/.next"
```

### Login works but API calls fail

- Frontend `ERP_SERVER_URL` must be the backend origin
  `https://api.innerxbd.com`.
- Backend `CLIENT_URL` must be the exact frontend origin
  `https://erp.innerxbd.com`.
- Frontend `BETTER_AUTH_URL` must match the frontend domain.
- Confirm `curl -i "https://$API_DOMAIN/api/health"` returns JSON.

Back to [Contents](#contents).

---

<a id="checklists"></a>
## 14) Checklists

### First deploy

- [ ] Subdomains created in cPanel Domains and at the DNS provider
- [ ] A records for `api` and `erp` point to the server IP; DNS resolves
- [ ] AutoSSL issued for both subdomains
- [ ] Repos cloned into `repositories/ERP-Backend` and `repositories/ERP-Frontend`
- [ ] Two Node.js apps created in Production mode with correct root, URL, and startup file
- [ ] Backend env vars set; same `DATABASE_URL` + `ENCRYPTION_KEY` when reusing the DB
- [ ] Backend: `npm install --include=dev --ignore-scripts`
- [ ] Backend: `./node_modules/.bin/prisma generate` (and `db push` for a new DB)
- [ ] Backend: `npm run build`; `dist/server.js` exists; app restarted
- [ ] `https://api.innerxbd.com/api/health` returns JSON
- [ ] Frontend env vars set (`ERP_SERVER_URL`, `BETTER_AUTH_URL`, `DATABASE_URL`, auth secret, SMTP)
- [ ] Frontend: `npm install --include=dev --ignore-scripts`
- [ ] Frontend built locally with `--webpack`; `.next` uploaded, extracted, and chmodded
- [ ] Frontend app restarted; `https://erp.innerxbd.com` loads
- [ ] Login tested with the new frontend domain
- [ ] Settings → Stores: Woo + SteadFast saved and tested
- [ ] Webhook URLs updated to the new backend domain
- [ ] Notification and status test passed

### Every redeploy

- [ ] `git push` from local
- [ ] Backend: `git pull` → `npm run build` → restart
- [ ] Backend dependencies changed: also `npm install --include=dev --ignore-scripts`
- [ ] Backend schema changed: also `prisma generate` + reviewed `db push`/migration
- [ ] Frontend: local `next build --webpack` → stop app → replace `.next` → chmod → start
- [ ] Frontend dependencies changed: `npm install --include=dev --ignore-scripts`
- [ ] Verify `/api/health` and the frontend login page

Back to [Contents](#contents).
