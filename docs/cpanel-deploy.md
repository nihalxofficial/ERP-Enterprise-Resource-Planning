# cPanel Deployment Guide — Backend (Express/Prisma) + Frontend (Next.js)

A complete, copy-paste guide for deploying, testing, and redeploying the
application on
cPanel with CloudLinux, LiteSpeed/`lsnode`, and Node.js 22.

The workflow is always **backend first, then frontend**:

1. Deploy backend
2. Test backend
3. Serve backend through the cPanel Node.js app
4. Deploy frontend
5. Test frontend
6. Serve frontend through the cPanel Node.js app

Only the values in [Guide values](#guide-values) need to be changed for another
project.

---

<a id="contents"></a>
## Contents

| # | Topic | What it covers |
|---|---|---|
| 1 | [Guide values](#guide-values) | Paths, domains, and reusable terminal variables |
| 2 | [Project requirements](#project-requirements) | Required backend and frontend files |
| 3 | [DNS and SSL](#dns-ssl) | Subdomains, A records, Namecheap/Cloudflare, AutoSSL |
| 4 | [Clone repositories](#clone-repositories) | Clone backend first, then frontend |
| 5 | [Create Node.js apps](#create-node-apps) | Backend app settings, then frontend app settings |
| 6 | [Environment variables](#environment-variables) | Backend env, then frontend env |
| 7 | [Backend deploy](#backend-deploy) | Install, Prisma 7, build, restart, health check |
| 8 | [Backend test from Terminal](#backend-test) | Run Express manually, check env, curl health, logs |
| 9 | [Backend redeploy](#backend-redeploy) | Code, dependency, schema, and env changes |
| 10 | [Backend troubleshooting](#backend-troubleshooting) | 404, Prisma 8, 500/503, logs, CORS |
| 11 | [Frontend deploy](#frontend-deploy) | Install deps, local Webpack build, upload `.next` |
| 12 | [Frontend test from Terminal](#frontend-test) | Run Next.js manually, test pages, logs |
| 13 | [Frontend redeploy](#frontend-redeploy) | Local build, replace `.next`, restart, env changes |
| 14 | [Frontend troubleshooting](#frontend-troubleshooting) | Chunks/CSS, missing modules, permissions, login/API |
| 15 | [After first deploy](#after-first-deploy) | Stores, webhooks, notification test, CORS |
| 16 | [Checklists](#checklists) | Backend first, then frontend |

Back to [Contents](#contents).

---

<a id="guide-values"></a>
## 1) Guide values

Paste this once in the **cPanel Terminal**. Change the values for another
project.

```bash
export BACKEND_DIR="$HOME/repositories/backend-app"
export BACKEND_VENV="$HOME/nodevenv/repositories/backend-app/22/bin/activate"

export FRONTEND_DIR="$HOME/repositories/frontend-app"
export FRONTEND_VENV="$HOME/nodevenv/repositories/frontend-app/22/bin/activate"

export API_DOMAIN="api.example.com"
export APP_DOMAIN="app.example.com"
```

Verify the paths after creating the Node.js apps:

```bash
ls -la "$HOME/repositories"
ls "$HOME/nodevenv/repositories/"
```

Each virtualenv path must match the application root directory. If the
application root is `repositories/backend-app`, the virtualenv is normally
`$HOME/nodevenv/repositories/backend-app/22/bin/activate`.

Local frontend project path (PowerShell): `C:\path\to\frontend`

Back to [Contents](#contents).

---

<a id="project-requirements"></a>
## 2) Project requirements

### 2.1 Backend

- `package.json` entry: `"main": "dist/server.js"`
- Node.js engine: `22.x`
- Server listens on the hosting port without converting it to a number:

```ts
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server listening on ${port}`));
```

- Prisma version must be **7.x**. Never run bare `npx prisma` on cPanel; it can
  download Prisma 8 and fail. Always use `./node_modules/.bin/prisma`.

### 2.2 Frontend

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
   - `api.example.com` for the backend
   - `app.example.com` for the frontend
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
nslookup -type=ns example.com 8.8.8.8
```

Check that the new records resolve:

```bash
nslookup api.example.com 8.8.8.8
nslookup app.example.com 8.8.8.8
```

If `curl` says `Could not resolve host`, DNS is not ready yet. cPanel's Zone
Editor cannot fix a domain whose DNS is managed at Namecheap or Cloudflare.

4. cPanel → **SSL/TLS Status** → **Run AutoSSL** after DNS resolves.

Back to [Contents](#contents).

---

<a id="clone-repositories"></a>
## 4) Clone repositories

Clone the backend first, then the frontend. Use **cPanel → Git™ Version
Control** (one repository at a time) or the terminal alternative below.

### 4.1 Backend repository (cPanel Git Version Control)

cPanel → **Git™ Version Control** → **Create** → **Clone a Repository**:

| Field | Value |
|---|---|
| Clone URL | `<BACKEND_REPO_URL>` |
| Repository Path | `/home/<cpanel-user>/repositories/backend-app` |
| Repository Name | `backend-app` |
| Checked-Out Branch | `main` |

After cloning, confirm the repository path and branch on the repository card.
The path must be `repositories/backend-app`; if the directory was misspelled,
rename it before creating the Node.js app.

### 4.2 Frontend repository (cPanel Git Version Control)

Repeat **Git™ Version Control → Create → Clone a Repository**:

| Field | Value |
|---|---|
| Clone URL | `<FRONTEND_REPO_URL>` |
| Repository Path | `/home/<cpanel-user>/repositories/frontend-app` |
| Repository Name | `frontend-app` |
| Checked-Out Branch | `main` |

### 4.3 Terminal alternative

If the repositories are not cloned from the cPanel interface, run:

```bash
mkdir -p "$HOME/repositories"
cd "$HOME/repositories"

git clone <BACKEND_REPO_URL> backend-app
git clone <FRONTEND_REPO_URL> frontend-app
```

The directory names must match the values in
[Guide values](#guide-values) so the virtualenv and Node.js app paths line up.
Use only one clone method per directory; do not clone the same repository twice.

Back to [Contents](#contents).

---

<a id="create-node-apps"></a>
## 5) Create Node.js apps

cPanel → **Setup Node.js App → Create Application**. Create the backend app
first, then the frontend app.

### 5.1 Backend Node.js app

| Setting | Backend app |
|---|---|
| Node.js version | `22` |
| Application mode | `Production` |
| `NODE_ENV` value | Enabled / `Production` |
| Application root | `repositories/backend-app` |
| Application URL | `api.example.com` (new API subdomain) |
| Application startup file | `dist/server.js` |

If cPanel refuses `dist/server.js` because it does not exist yet, create the
placeholder before saving the app:

```bash
mkdir -p "$HOME/repositories/backend-app/dist"
touch "$HOME/repositories/backend-app/dist/server.js"
```

The real build replaces that placeholder in [Backend deploy](#backend-deploy).

### 5.2 Frontend Node.js app

| Setting | Frontend app |
|---|---|
| Node.js version | `22` |
| Application mode | `Production` |
| `NODE_ENV` value | Enabled / `Production` |
| Application root | `repositories/frontend-app` |
| Application URL | `app.example.com` (new app subdomain) |
| Application startup file | `server.js` |

Notes:

- Only **one** Node.js app per domain. Delete duplicate mappings if a domain
  returns 404.
- `Application mode = Production` sets `NODE_ENV=production`. Development mode
  does not prevent the domain from resolving, but it changes runtime behavior
  and logging and should not be used for deployment.

Back to [Contents](#contents).

---

<a id="environment-variables"></a>
## 6) Environment variables

Set these in **Setup Node.js App → Environment variables**, then restart the
app after any change.

### 6.1 Backend environment variables

Required:

| Name | Example / note |
|---|---|
| `DB_PROVIDER` | `postgresql` |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/dbname?schema=public` |
| `ENCRYPTION_KEY` | 64-char hex; encrypts store secrets and backup payloads |
| `CRON_SECRET` | strong random secret; must match the frontend value |
| `CLIENT_URL` | `https://app.example.com` (exact frontend origin for CORS) |
| `TZ` | `Asia/Dhaka` (optional but recommended) |

Optional fallbacks only:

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
[Backend deploy](#backend-deploy).

### 6.2 Frontend environment variables

Required:

| Name | Example / note |
|---|---|
| `ERP_SERVER_URL` | `https://api.example.com` (no trailing slash) |
| `BETTER_AUTH_URL` | `https://app.example.com` (exact frontend origin) |
| `BETTER_AUTH_SECRET` | existing auth secret; keep stable |
| `DATABASE_URL` | same PostgreSQL URL used by auth |
| `CRON_SECRET` | same value as backend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | password-reset email |
| `TZ` | `Asia/Dhaka` (optional) |

Do not commit `.env`, `.env.local`, `.next`, `node_modules`, or zip files.

Back to [Contents](#contents).

---

<a id="backend"></a>
## 7) Backend — deploy, test, redeploy

Complete the backend steps before starting the frontend.

<a id="backend-deploy"></a>
### 7.1 Backend deploy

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
request never reached Express; see
[Backend troubleshooting](#backend-troubleshooting).

For direct terminal testing and log inspection, see
[Backend test from Terminal](#backend-test).

<a id="backend-test"></a>
### 7.2 Backend test from Terminal

Use this when the public domain is not resolving yet, or when you need to see
startup errors directly. Run the manual test in a terminal tab; stop it before
starting the app from cPanel if both use the same port.

Check files and environment:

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
export CLIENT_URL="https://app.example.com"
export TZ=Asia/Dhaka
```

Run Express in the foreground:

```bash
node dist/server.js
```

Expected startup output:

```text
Server listening on 5000
```

On a healthy app the reconcile poller also logs shortly after boot:

```text
Reconcile: { steadfast: { ... }, orders: { ... } }
```

If an error appears here (missing env, database connection, Prisma client), it
is the root cause of the public 500/503.

Test from a second terminal using the port printed by the server (or the port
assigned by cPanel):

```bash
curl -i http://127.0.0.1:5000/api/health
```

Test the LiteSpeed host mapping without DNS:

```bash
curl -i -H "Host: api.example.com" http://127.0.0.1/api/health
```

If SSL is already issued, test the HTTPS mapping with the server IP:

```bash
curl -k -i --resolve api.example.com:443:<server-ip> https://api.example.com/api/health
```

Check logs:

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
```

Press `Ctrl+C` in the terminal running `node dist/server.js`, then in cPanel go
to **Setup Node.js App → backend app → Stop → Start/Restart**. Do not leave the
manual foreground server running while also starting the app from cPanel.

<a id="backend-redeploy"></a>
### 7.3 Backend redeploy

Push from the local machine first, then update on cPanel. Never clone again for
routine updates.

#### Code changed (no dependency or schema change)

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

#### Dependencies changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm install --include=dev --ignore-scripts
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

#### Prisma schema changed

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

#### Environment changed

Update the values in **Setup Node.js App → Environment variables**, then
**Restart** the backend app. No rebuild or `git pull` is required.

<a id="backend-troubleshooting"></a>
### 7.4 Backend troubleshooting

#### HTML 404 from LiteSpeed (not JSON)

The request never reached Express.

1. Run the backend manually from
   [Backend test from Terminal](#backend-test) and confirm it prints the
   listening line.
2. Confirm `dist/server.js` exists and is fresh: `ls -l dist/server.js`.
3. Check cPanel → **Setup Node.js App** has exactly one app for the domain.
4. Inspect the document-root mapping:

```bash
cat "$HOME/api.example.com/.htaccess"
```

It should reference the application root and startup file `dist/server.js`.

5. Test the origin directly:

```bash
curl -i -H "Host: api.example.com" http://127.0.0.1/api/health
```

#### `prisma generate` fails or mentions Prisma 8

Use the project-local CLI only:

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
npm install --include=dev --ignore-scripts
./node_modules/.bin/prisma --version   # must be 7.x
./node_modules/.bin/prisma generate
```

#### 500 or 503 after backend deploy

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
```

Common causes: missing `DATABASE_URL`, `ENCRYPTION_KEY`, or `CRON_SECRET`;
database schema not synced; app not restarted after build.

#### Backend health works but frontend calls fail

Check backend `CLIENT_URL` equals the exact frontend origin
`https://app.example.com`, and confirm the frontend `ERP_SERVER_URL` points to
`https://api.example.com`.

Back to [Contents](#contents).

---

<a id="frontend"></a>
## 8) Frontend — deploy, test, redeploy

Complete the backend deploy and backend health check first, then deploy the
frontend.

<a id="frontend-deploy"></a>
### 8.1 Frontend deploy

#### Install dependencies on cPanel

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

npm install --include=dev --ignore-scripts
```

#### Build locally with Webpack

On the local PC (PowerShell):

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

Why `--webpack`: Turbopack can hit cPanel symlink/thread limits (`EAGAIN`).

#### Upload `.next` to cPanel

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
[Frontend test from Terminal](#frontend-test).

<a id="frontend-test"></a>
### 8.2 Frontend test from Terminal

Use this to verify that the uploaded `.next` build, environment variables, and
Node dependencies are valid before the public domain is ready.

Check build and environment:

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
export ERP_SERVER_URL="https://api.example.com"
export BETTER_AUTH_URL="https://app.example.com"
export BETTER_AUTH_SECRET="<same stable secret>"
export DATABASE_URL="postgresql://user:pass@localhost:5432/dbname?schema=public"
export CRON_SECRET="<same as backend>"
export TZ=Asia/Dhaka
```

Run Next.js in the foreground:

```bash
HOSTNAME=127.0.0.1 PORT=3000 node server.js
```

Expected output:

```text
> Ready on http://127.0.0.1:3000
```

If port `3000` is busy, use another free port such as `3001`.

Test from a second terminal:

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
`https://api.example.com` for production.

LiteSpeed host mapping without DNS:

```bash
curl -i -H "Host: app.example.com" http://127.0.0.1/auth/login
```

Check logs:

```bash
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

Press `Ctrl+C`, then use cPanel **Setup Node.js App → frontend app → Stop →
Start/Restart**.

<a id="frontend-redeploy"></a>
### 8.3 Frontend redeploy

Push from the local machine first, then build and upload the new `.next`.

#### Build locally with Webpack

Local PowerShell:

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

#### Replace `.next` on cPanel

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

#### Dependencies changed

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
```

Then restart the frontend app.

#### Environment changed

Update **Setup Node.js App → Environment variables**, then **Restart** the
frontend app. No rebuild is needed when only environment values change.

<a id="frontend-troubleshooting"></a>
### 8.4 Frontend troubleshooting

#### `Could not resolve host`

DNS is not resolving before the request reaches the app. Fix DNS using
[DNS and SSL](#dns-ssl), then verify:

```bash
nslookup api.example.com 8.8.8.8
nslookup app.example.com 8.8.8.8
```

Make sure both subdomains exist in cPanel → **Domains**, otherwise the Node
apps have no document root/mapping.

#### CSS/Tailwind missing or chunk 404/500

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

#### `Cannot find module 'qrcode'` or another module

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
mkdir -p tmp && touch tmp/restart.txt
```

#### `Could not find a production build in the '.next' directory`

Upload and extract a fresh local `.next` build; confirm `.next/BUILD_ID`
exists; do not run `next dev` before zipping.

#### 500 or 503 after frontend deploy

```bash
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

Common causes: missing `BETTER_AUTH_SECRET`, `DATABASE_URL`, or
`ERP_SERVER_URL`; `.next` not uploaded/extracted completely; app not restarted
after build.

#### `.next` permission errors after extracting a Windows zip

```bash
chmod -R u+rwX,go+rX "$FRONTEND_DIR/.next"
```

#### Login works but API calls fail

- Frontend `ERP_SERVER_URL` must be the backend origin
  `https://api.example.com`.
- Backend `CLIENT_URL` must be the exact frontend origin
  `https://app.example.com`.
- Frontend `BETTER_AUTH_URL` must match the frontend domain.
- Confirm `curl -i "https://$API_DOMAIN/api/health"` returns JSON.

Back to [Contents](#contents).

---

<a id="after-first-deploy"></a>
## 9) After first deploy

Run this only after both backend and frontend are live and verified.

1. Log in as admin → **Settings → Stores**.
2. WooCommerce card: URL, Consumer Key, Consumer Secret, **Webhook Secret** →
   **Save & Connect** → **Test / Ping**.
3. SteadFast card: API Key, Secret Key, **Webhook Token**, Base URL, auto-book,
   **Pickup address ID** → **Save & Connect** → **Test / Ping**.
4. Set webhook URLs in the provider panels:

```text
WooCommerce:  https://api.example.com/api/webhooks/woo
SteadFast:    https://api.example.com/api/webhooks/steadfast
```

5. Verify that changing an order status in Woo updates the ERP and creates a
   notification within 5 seconds, and that a SteadFast status change updates the
   courier status and notification.
6. Confirm the backup schedule time under **Settings → Backup**. The default is
   `00:00` midnight in `Asia/Dhaka`.

Back to [Contents](#contents).

---

<a id="checklists"></a>
## 10) Checklists

### 10.1 Backend first deploy

- [ ] Backend subdomain created in cPanel Domains and at the DNS provider
- [ ] `api` A record points to the server IP; DNS resolves
- [ ] AutoSSL issued for the backend subdomain
- [ ] Backend repo cloned into `repositories/backend-app`
- [ ] Backend Node.js app created in Production mode with root `repositories/backend-app`, URL `api.example.com`, startup file `dist/server.js`
- [ ] Backend env vars set; same `DATABASE_URL` + `ENCRYPTION_KEY` when reusing the DB
- [ ] `npm install --include=dev --ignore-scripts`
- [ ] `./node_modules/.bin/prisma generate` (and `db push` for a new DB)
- [ ] `npm run build`; `dist/server.js` exists; app restarted
- [ ] `https://api.example.com/api/health` returns JSON
- [ ] Manual terminal test passed if needed

### 10.2 Frontend first deploy

- [ ] Frontend subdomain created in cPanel Domains and at the DNS provider
- [ ] `erp` A record points to the server IP; DNS resolves
- [ ] AutoSSL issued for the frontend subdomain
- [ ] Frontend repo cloned into `repositories/frontend-app`
- [ ] Frontend Node.js app created in Production mode with root `repositories/frontend-app`, URL `app.example.com`, startup file `server.js`
- [ ] Frontend env vars set (`ERP_SERVER_URL`, `BETTER_AUTH_URL`, `DATABASE_URL`, auth secret, SMTP)
- [ ] `npm install --include=dev --ignore-scripts`
- [ ] Frontend built locally with `--webpack`; `.next` uploaded, extracted, and chmodded
- [ ] Frontend app restarted; `https://app.example.com` loads
- [ ] Login tested with the new frontend domain
- [ ] Settings → Stores: Woo + SteadFast saved and tested
- [ ] Webhook URLs updated to the new backend domain
- [ ] Notification and status test passed

### 10.3 Every redeploy — backend first

- [ ] `git push` backend changes from local
- [ ] Backend: `git pull` → `npm run build` → restart
- [ ] Dependencies changed: also `npm install --include=dev --ignore-scripts`
- [ ] Schema changed: also `prisma generate` + reviewed `db push`/migration
- [ ] Verify `https://api.example.com/api/health`

### 10.4 Then frontend

- [ ] `git push` frontend changes from local
- [ ] Frontend: local `next build --webpack` → stop app → replace `.next` → chmod → start
- [ ] Dependencies changed: `npm install --include=dev --ignore-scripts`
- [ ] Verify `https://app.example.com/auth/login` and a real login

Back to [Contents](#contents).
