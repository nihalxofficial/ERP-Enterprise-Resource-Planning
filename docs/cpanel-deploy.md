# cPanel Deployment Guide — Next.js (frontend) + Express/Prisma (backend)

A copy‑paste guide for **first deploy** and **every redeploy** on cPanel
(CloudLinux / LiteSpeed / Node 22), for this project and future
Next.js + Express projects.

> Replace only the variable block in §0. Everything else can be copied as-is.

---

## 0) Values used by this guide

Paste this once in the cPanel Terminal; change the values for the project.

```bash
export BACKEND_DIR="$HOME/repositories/ERP-Server"
export BACKEND_VENV="$HOME/nodevenv/repositories/ERP-Server/22/bin/activate"

export FRONTEND_DIR="$HOME/repositories/ERP-Enterprise-Resource-Planning"
export FRONTEND_VENV="$HOME/nodevenv/repositories/ERP-Enterprise-Resource-Planning/22/bin/activate"

export API_DOMAIN="api.softfitbd.shop"
export APP_DOMAIN="erp.softfitbd.shop"
```

If a virtualenv path is wrong:

```bash
ls "$HOME/nodevenv/repositories/"
# use the matching <repo-name>/<node-version>/bin/activate
```

Local frontend path (PowerShell): `C:\Users\MY PC\Next.js\Erp\erp`

---

## 1) First deploy

### 1.1 Project files that must exist

**Backend `package.json`** (Express + TypeScript + Prisma 7):

```json
{
  "main": "dist/server.js",
  "engines": { "node": "22.x" },
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

The server must listen on the Passenger `PORT`:

```ts
// src/server.ts
const port = process.env.PORT || 5000; // do NOT wrap in Number()
app.listen(port, () => console.log(`ERP server listening on ${port}`));
```

**Frontend `package.json`**:

```json
{
  "engines": { "node": "22.x" },
  "scripts": { "build": "next build", "start": "next start" }
}
```

**Frontend `server.js`** (forces production mode on CloudLinux):

```js
process.env.NODE_ENV = "production";
const { createServer } = require("node:http");
const next = require("next");

const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = Number(process.env.PORT) || 3000;

const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
```

**Frontend `postcss.config.mjs`** (Tailwind v4 with `--webpack`):

```js
export default { plugins: { "@tailwindcss/postcss": {} } };
```

Install `@tailwindcss/postcss` as a dev dependency.

---

### 1.2 DNS + SSL

1. cPanel → **Domains** → create subdomains, e.g. `api.example.com`, `app.example.com`.
2. Get the server IP:
   ```bash
   hostname -I
   ```
3. Add DNS **A records** for `api` and `app` to that IP.
4. cPanel → **SSL/TLS Status** → **Run AutoSSL**.
   - With Cloudflare, set the records to **DNS Only / Grey cloud** until AutoSSL finishes.

---

### 1.3 Clone the repositories

```bash
mkdir -p "$HOME/repositories"
cd "$HOME/repositories"

git clone <BACKEND_REPO_URL> ERP-Server
git clone <FRONTEND_REPO_URL> ERP-Enterprise-Resource-Planning
```

---

### 1.4 Create the two Node.js apps

cPanel → **Setup Node.js App → Create Application**.

| Setting | Backend app | Frontend app |
|---|---|---|
| Node.js version | 22 | 22 |
| Application mode | Production | Production |
| Application root | `repositories/ERP-Server` | `repositories/ERP-Enterprise-Resource-Planning` |
| Application URL | `api.example.com` | `app.example.com` |
| Application startup file | `dist/server.js` | `server.js` |

> Only **one** app per domain. Delete duplicates; they cause 404s.

---

### 1.5 Backend: install, Prisma, build, restart

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

# `--include=dev` is required: cPanel sets NODE_ENV=production and
# otherwise skips TypeScript/Prisma CLI.
npm install --include=dev --ignore-scripts
```

**Prisma 7 — never use bare `npx prisma`** (it downloads Prisma 8 and fails):

```bash
./node_modules/.bin/prisma --version   # must print 7.x
./node_modules/.bin/prisma generate
./node_modules/.bin/prisma db push     # first deploy only; back up first
```

Build + restart:

```bash
npm run build
ls -l dist/server.js                   # must exist
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel → Setup Node.js App → backend → **Restart**.

Verify (replace the domain):

```bash
curl -i "https://$API_DOMAIN/"
curl -i "https://$API_DOMAIN/api/health"
```

Expected: JSON like `{"success":true,"message":"OK"}` — **not** an HTML 404 page.

---

### 1.6 Frontend: install deps on cPanel

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
```

No build happens on cPanel. The frontend is built locally (§1.7).

---

### 1.7 Frontend: build locally with Webpack, upload `.next`

On the local PC (PowerShell):

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

Why `--webpack`: Turbopack hits cPanel symlink/thread limits (`EAGAIN`).

Then in cPanel **File Manager** (`$FRONTEND_DIR`):

1. Delete the old `.next` folder.
2. Upload `next.zip`.
3. **Extract** it.

In cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

git pull
chmod -R u+rwX,go+rX .next     # fixes Windows zip permissions
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

**Important:** cPanel runs Node apps with LiteSpeed `lsnode`, not Phusion
Passenger. `touch tmp/restart.txt` is **not enough** — use
**Setup Node.js App → Stop app → Start/Restart**. Always **Stop the app,
delete the old `.next` completely, extract the new zip, then Start**.
Never extract over a running build: old HTML keeps references to old
hashed chunks/CSS and the browser gets `ChunkLoadError` or 500s.

Also do **not** run `next dev` on your PC between `next build` and zipping:
Next 16 keeps dev output in `.next/dev`; a dev run can leave `.next` with
only `dev`, so the zip has no `BUILD_ID`, `static`, or `server`.

Verify:

```bash
curl -I "https://$APP_DOMAIN"
```

---

### 1.8 Environment variables

Set these in **Setup Node.js App → Environment variables**.

**Backend (required)**

| Name | Example / note |
|---|---|
| `DB_PROVIDER` | `postgresql` |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/db?schema=public` |
| `ENCRYPTION_KEY` | 64-char hex; encrypts DB secrets + backups |
| `CRON_SECRET` | random hex; must match the frontend cron secret |
| `CLIENT_URL` | `https://app.example.com` (frontend origin for CORS) |

**Backend (optional fallbacks only — prefer Settings → Stores)**

`WOOCOMMERCE_*`, `STEADFAST_*`, `TZ`, `RECONCILE_INTERVAL_MINUTES`,
`STEADFAST_PICKUP_ADDRESS_ID`.

> Integrations are DB-first and can run with no integration env at all.
> Save Woo/SteadFast credentials, webhook secrets/tokens and the SteadFast
> **Pickup address ID** in **Settings → Stores** (they are stored encrypted
> in `WooCommerceStore` / `SteadFastStore`). `ENCRYPTION_KEY` must stay in
> env because it decrypts those DB secrets and backups.

**Frontend (required)**

| Name | Example / note |
|---|---|
| `ERP_SERVER_URL` | `https://api.example.com` |
| `BETTER_AUTH_URL` | `https://app.example.com` |
| `BETTER_AUTH_SECRET` | same secret used by auth |
| `DATABASE_URL` | same Postgres URL (Better Auth) |
| `CRON_SECRET` | same as backend |
| `SMTP_*` | password-reset email |
| `TZ` | `Asia/Dhaka` (optional) |

Do **not** commit `.env`, `.next`, `node_modules`, or zip files.

---

### 1.9 After first deploy (one-time)

1. Log in as admin → **Settings → Stores**.
2. WooCommerce card: URL, Consumer Key, Consumer Secret, **Webhook Secret**
   → **Save & Connect** → **Test / Ping**.
3. SteadFast card: API Key, Secret Key, **Webhook Token**, Base URL,
   auto-book, **Pickup address ID** → **Save & Connect** → **Test / Ping**.
4. Set webhook URLs in the providers:

   ```text
   WooCommerce:  https://api.example.com/api/webhooks/woo
   SteadFast:    https://api.example.com/api/webhooks/steadfast
   ```

   Use the same secrets/tokens saved in Step 2–3.
5. Verify: change an order status in Woo → notification arrives within 5s;
   SteadFast status change → courier status + notification update.

---

## 2) Redeploy after code changes

Push locally first. On cPanel **never clone again** — `git pull`.

### 2.1 Backend code changed (no dependency/schema change)

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

Restart the backend app in cPanel if needed. Verify:

```bash
curl -i "https://$API_DOMAIN/api/health"
```

### 2.2 Backend dependencies changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm install --include=dev --ignore-scripts
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

### 2.3 Backend Prisma schema changed

The generated client is gitignored, so always regenerate.

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

git pull
npm install --include=dev --ignore-scripts

./node_modules/.bin/prisma generate
./node_modules/.bin/prisma db push     # back up the DB first

npm run build
mkdir -p tmp && touch tmp/restart.txt
```

> `npx prisma ...` may resolve Prisma **8** and fail with
> `prisma generate is a Prisma 7 command`. Always use
> `./node_modules/.bin/prisma ...`.
>
> For production, prefer a reviewed migration (`prisma migrate deploy`)
> over `db push` when the project has a migrations folder.

### 2.4 Frontend changed

Local PowerShell:

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

cPanel File Manager: delete old `.next`, upload `next.zip`, extract.

cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

git pull
chmod -R u+rwX,go+rX .next
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel **Stop app → Start/Restart** and purge Cloudflare. A running
`lsnode` keeps the previous build manifest in memory and serves old HTML
even after `.next` is replaced.

If `package.json` changed (new dependency):

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
```

### 2.5 Only settings/env changed

- Integration keys/tokens: **Settings → Stores** → Save & Connect → Test.
- Env vars: cPanel Node app → Environment variables → **Restart app**.
- No rebuild and no `git pull` are required for DB-saved integration settings.

---

## 3) Troubleshooting

### HTML 404 from LiteSpeed (not JSON)

The request never reached Express.

1. Check the app on the server itself:
   ```bash
   source "$BACKEND_VENV"
   cd "$BACKEND_DIR"
   node dist/server.js
   ```
   In another cPanel terminal:
   ```bash
   curl -i http://127.0.0.1:5000/api/health
   ```
   - 200 → app is fine; fix the cPanel app mapping / docroot.
   - refused → app is not running; check build and logs.
2. Confirm `dist/server.js` exists and is fresh: `ls -l dist/server.js`.
3. cPanel → Setup Node.js App: **one** app per domain. Destroy duplicates.
4. Check the Passenger mapping:
   ```bash
   cat /home/<user>/api.example.com/.htaccess
   ```
   It must contain `PassengerAppRoot`, `PassengerStartupFile dist/server.js`,
   and `PassengerNodejs .../bin/node`.
5. Cloudflare test (grey cloud or direct origin):
   ```bash
   hostname -I
   curl -k -i --resolve api.example.com:443:<server-ip> https://api.example.com/api/health
   ```
6. Check app logs:
   ```bash
   tail -n 80 "$BACKEND_DIR/stderr.log"
   tail -n 80 "$FRONTEND_DIR/stderr.log"
   ```

### Frontend CSS/Tailwind missing, chunk 500/404, `x-nextjs-cache: STALE`

The server is serving an old HTML build (old process/cache) against a new
`.next`, or the zip missed files. Check:

```bash
cat .next/BUILD_ID
ls .next/static/css .next/static/chunks/app/
curl -s "https://app.example.com/auth/login" | grep -o 'css/[a-z0-9]*\\.css'
curl -I "https://app.example.com/_next/static/css/<hash>.css"
```

- File in HTML but missing on disk / 404 → incomplete zip or old process;
  stop app, `rm -rf .next`, extract fresh zip, start.
- `x-nextjs-cache: HIT/STALE` on HTML that references missing hashed files
  → restart the app and purge Cloudflare/browser cache.
- Ensure `server.js` passes `dir: __dirname` to `next(...)` so the build
  is resolved from the app root, not from an arbitrary `cwd`.

### `npx prisma generate` → “Prisma 8 / not available”

Use the project-local Prisma 7 CLI:

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
npm install --include=dev --ignore-scripts
./node_modules/.bin/prisma --version   # 7.x
./node_modules/.bin/prisma generate
```

### `Cannot find module 'qrcode'` (frontend)

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
mkdir -p tmp && touch tmp/restart.txt
```

### 500 / 503 after deploy

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

Common causes: env missing (`DATABASE_URL`, `ENCRYPTION_KEY`,
`BETTER_AUTH_SECRET`, `ERP_SERVER_URL`), DB not migrated, or the app not
restarted after `npm run build`.

### `.next` permission errors (Windows zip)

```bash
chmod -R u+rwX,go+rX "$FRONTEND_DIR/.next"
```

### Login works but API calls fail

- Check `ERP_SERVER_URL` on the frontend points to `https://api.example.com`.
- Check `CLIENT_URL` on the backend is the exact frontend origin (CORS).
- Check `BETTER_AUTH_URL` matches the frontend domain.

---

## 4) Checklists

### First deploy

- [ ] Subdomains + A records + AutoSSL
- [ ] Repos cloned with the names used in §0
- [ ] Two Node apps; correct root/url/startup file; no duplicates
- [ ] Backend venv activated; `npm install --include=dev --ignore-scripts`
- [ ] `./node_modules/.bin/prisma generate` + `db push`
- [ ] `npm run build`; `dist/server.js` exists; app restarted
- [ ] `https://api.../api/health` returns JSON
- [ ] Frontend built locally with `--webpack`; `.next` uploaded/extracted/chmod
- [ ] Frontend restarted; `https://app...` loads
- [ ] Env vars set on both apps
- [ ] Settings → Stores: Woo + SteadFast saved and tested
- [ ] Webhook URLs set in Woo and SteadFast panels
- [ ] Notification/status test passed

### Every redeploy

- [ ] `git push` from local
- [ ] Backend: `git pull` → `npm run build` → restart
- [ ] Backend deps changed: also `npm install --include=dev --ignore-scripts`
- [ ] Schema changed: also `prisma generate` + `db push`
- [ ] Frontend: local `next build --webpack` → upload `.next` → pull/chmod/restart
- [ ] Verify `/api/health` and the frontend home page
