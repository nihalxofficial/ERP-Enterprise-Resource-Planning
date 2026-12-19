# cPanel Deployment Guide — Backend (Express/Prisma) + Frontend (Next.js)

Deploy, test, and redeploy the app on cPanel (CloudLinux, LiteSpeed/`lsnode`,
Node.js 22). Always work **backend first, then frontend**.

Replace the placeholder names and domains in
[Guide values](#guide-values) with your project values. Everything else can be
copied as-is.

---

<a id="contents"></a>
## Contents

| # | Topic | Link |
|---|---|---|
| 1 | Guide values (paths, domains, variables) | [Open](#guide-values) |
| 2 | Before deploy: subdomains, DNS, SSL | [Open](#before-deploy) |
| 3 | Clone repositories | [Open](#clone-repos) |
| 4 | Create Node.js apps | [Open](#create-apps) |
| 5 | Environment variables | [Open](#env-vars) |
| 6 | Backend deploy | [Open](#backend-deploy) |
| 7 | Backend test from cPanel Terminal | [Open](#backend-test) |
| 8 | Backend redeploy | [Open](#backend-redeploy) |
| 9 | Frontend deploy | [Open](#frontend-deploy) |
| 10 | Frontend test from cPanel Terminal | [Open](#frontend-test) |
| 11 | Frontend redeploy | [Open](#frontend-redeploy) |
| 12 | Troubleshooting | [Open](#troubleshooting) |
| 13 | Checklists | [Open](#checklist) |

Back to [Contents](#contents).

---

<a id="guide-values"></a>
## 1) Guide values

Run once in the **cPanel Terminal**:

```bash
export BACKEND_DIR="$HOME/repositories/backend-app"
export BACKEND_VENV="$HOME/nodevenv/repositories/backend-app/22/bin/activate"

export FRONTEND_DIR="$HOME/repositories/frontend-app"
export FRONTEND_VENV="$HOME/nodevenv/repositories/frontend-app/22/bin/activate"

export API_DOMAIN="api.example.com"
export APP_DOMAIN="app.example.com"
```

Verify the actual paths after creating the Node.js apps:

```bash
ls -la "$HOME/repositories"
ls "$HOME/nodevenv/repositories/"   # -> backend-app/  frontend-app/
```

> The virtualenv path must match the application root directory. If the app
> root is `repositories/backend-app`, the venv is normally
> `$HOME/nodevenv/repositories/backend-app/22/bin/activate`.

Local frontend project path: `C:\path\to\frontend`

Back to [Contents](#contents).

---

<a id="before-deploy"></a>
## 2) Before deploy: subdomains, DNS, SSL

1. cPanel → **Domains** → create both subdomains:
   - `api.example.com` (backend)
   - `app.example.com` (frontend)
2. Get the server IP:

```bash
hostname -I   # -> e.g. 203.0.113.10
```

3. Add DNS **A records** for `api` and `app` pointing to that IP.

Check where DNS is managed:

```bash
nslookup -type=ns example.com 8.8.8.8   # -> nameserver list
```

- cPanel nameservers → cPanel **Zone Editor**
- Namecheap nameservers (`dns1.registrar-servers.com`) → Namecheap **Advanced DNS**
- Cloudflare → Cloudflare DNS (use **DNS only / grey cloud** until AutoSSL is done)

Verify DNS:

```bash
nslookup api.example.com 8.8.8.8   # -> server IP
nslookup app.example.com 8.8.8.8   # -> server IP
```

4. cPanel → **SSL/TLS Status** → **Run AutoSSL**.

> `curl: Could not resolve host` means DNS is not ready yet. Fix the A records
> first; cPanel Zone Editor cannot edit a domain hosted on Namecheap/Cloudflare.

Back to [Contents](#contents).

---

<a id="clone-repos"></a>
## 3) Clone repositories

Use **cPanel → Git™ Version Control → Create → Clone a Repository**.
Clone the backend first, then the frontend.

### 3.1 Backend

| Field | Value |
|---|---|
| Clone URL | `<BACKEND_REPO_URL>` |
| Repository Path | `/home/<cpanel-user>/repositories/backend-app` |
| Repository Name | `backend-app` |
| Branch | `main` |

### 3.2 Frontend

| Field | Value |
|---|---|
| Clone URL | `<FRONTEND_REPO_URL>` |
| Repository Path | `/home/<cpanel-user>/repositories/frontend-app` |
| Repository Name | `frontend-app` |
| Branch | `main` |

Expected outcome: both repositories appear in Git Version Control with the
checked-out branch `main`, and the exact directory names match
[Guide values](#guide-values).

Terminal alternative:

```bash
mkdir -p "$HOME/repositories"
cd "$HOME/repositories"
git clone <BACKEND_REPO_URL> backend-app
git clone <FRONTEND_REPO_URL> frontend-app
```

> Use one clone method per directory. Do not clone the same repository twice.

Back to [Contents](#contents).

---

<a id="create-apps"></a>
## 4) Create Node.js apps

cPanel → **Setup Node.js App → Create Application**. Create the backend app
first, then the frontend app. Use **Production** mode for both.

### 4.1 Backend app

| Field | Value |
|---|---|
| Node.js version | `22` |
| Application mode | `Production` (`NODE_ENV=production`) |
| Application root | `repositories/backend-app` |
| Application URL | `api.example.com` |
| Application startup file | `dist/server.js` |

If cPanel rejects `dist/server.js` because it does not exist yet:

```bash
mkdir -p "$HOME/repositories/backend-app/dist"
touch "$HOME/repositories/backend-app/dist/server.js"
```

### 4.2 Frontend app

| Field | Value |
|---|---|
| Node.js version | `22` |
| Application mode | `Production` (`NODE_ENV=production`) |
| Application root | `repositories/frontend-app` |
| Application URL | `app.example.com` |
| Application startup file | `server.js` |

> Use only one Node.js app per domain. Duplicate mappings cause 404 errors.
> Development mode does not affect DNS resolution, but should not be used for
> deployment.

Back to [Contents](#contents).

---

<a id="env-vars"></a>
## 5) Environment variables

Set in **Setup Node.js App → Environment variables** and restart the app after
any change.

### 5.1 Backend

| Name | Value / note |
|---|---|
| `DB_PROVIDER` | `postgresql` |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/dbname?schema=public` |
| `ENCRYPTION_KEY` | 64-char hex; encrypts store secrets and backups |
| `CRON_SECRET` | strong secret; must match the frontend |
| `CLIENT_URL` | `https://app.example.com` (exact frontend origin for CORS) |
| `TZ` | `Asia/Dhaka` |

WooCommerce/SteadFast env vars are optional fallbacks only. Save integration
credentials, webhook secrets/tokens, and the SteadFast pickup address ID in
**Settings → Stores**.

- **Existing database:** keep the same `DATABASE_URL` and `ENCRYPTION_KEY`.
  Changing `ENCRYPTION_KEY` makes encrypted store secrets and backups unreadable.
- **New database:** use a new `DATABASE_URL` and new `ENCRYPTION_KEY`
  (`openssl rand -hex 32`), then run `db push` in
  [Backend deploy](#backend-deploy). The database starts empty.

### 5.2 Frontend

| Name | Value / note |
|---|---|
| `ERP_SERVER_URL` | `https://api.example.com` (no trailing slash) |
| `BETTER_AUTH_URL` | `https://app.example.com` |
| `BETTER_AUTH_SECRET` | stable auth secret |
| `DATABASE_URL` | same PostgreSQL URL used by auth |
| `CRON_SECRET` | same value as backend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | password-reset email |
| `TZ` | `Asia/Dhaka` |

Never commit `.env`, `.env.local`, `.next`, `node_modules`, or zip files.

Back to [Contents](#contents).

---

<a id="backend-deploy"></a>
## 6) Backend deploy

Run in cPanel Terminal:

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

node -v                                        # -> v22.x
npm install --include=dev --ignore-scripts     # -> added N packages
./node_modules/.bin/prisma --version           # -> 7.x
./node_modules/.bin/prisma generate            # -> Generated Prisma Client
```

Database schema:

```bash
# New database only (back up first):
./node_modules/.bin/prisma db push             # -> database in sync / tables created
```

> **Existing database:** normally no `db push` is needed. If you run it to
> verify, expect `already in sync`; if a destructive warning appears, press
> `Ctrl+C` and stop.

Build and restart:

```bash
npm run build              # -> exits with no TypeScript errors
ls -l dist/server.js       # -> file exists
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel → **Setup Node.js App → backend app → Stop → Start/Restart**.

Verify:

```bash
curl -i "https://$API_DOMAIN/api/health"   # -> {"success":true,"message":"OK"}
```

An HTML 404 means the request did not reach Express; see
[Troubleshooting](#troubleshooting).

Back to [Contents](#contents).

---

<a id="backend-test"></a>
## 7) Backend test from cPanel Terminal

Use this to see startup logs or when DNS is not ready yet.

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"

node -v                       # -> v22.x
ls -l dist/server.js          # -> file exists
echo "DB:${DATABASE_URL:+set}"       # -> DB:set
echo "ENC:${ENCRYPTION_KEY:+set}"    # -> ENC:set
```

If env values are empty, export the same values from the cPanel app for this
test:

```bash
export DB_PROVIDER=postgresql
export DATABASE_URL="postgresql://user:pass@localhost:5432/dbname?schema=public"
export ENCRYPTION_KEY="<64-char hex>"
export CRON_SECRET="<same as frontend>"
export CLIENT_URL="https://app.example.com"
export TZ=Asia/Dhaka
```

Run Express:

```bash
node dist/server.js
# -> Server listening on 5000
# -> Reconcile: { ... }   (reconcile poller runs shortly after boot)
```

In a **second terminal**, test the running server:

```bash
curl -i http://127.0.0.1:5000/api/health        # -> {"success":true,"message":"OK"}
curl -i -H "Host: api.example.com" http://127.0.0.1/api/health   # -> same JSON via LiteSpeed
```

If SSL is ready, test HTTPS with the server IP:

```bash
curl -k -i --resolve api.example.com:443:<server-ip> \
  https://api.example.com/api/health   # -> {"success":true,"message":"OK"}
```

Check logs:

```bash
tail -n 80 "$BACKEND_DIR/stderr.log"
```

Press `Ctrl+C` to stop the manual server, then use cPanel **Stop →
Start/Restart**. Do not run the manual server and the cPanel app on the same
port at the same time.

Back to [Contents](#contents).

---

<a id="backend-redeploy"></a>
## 8) Backend redeploy

Push changes from local first. Then run the matching block on cPanel.

### 8.1 Code changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
git pull                    # -> Fast-forward
npm run build               # -> no TypeScript errors
mkdir -p tmp && touch tmp/restart.txt
curl -i "https://$API_DOMAIN/api/health"   # -> JSON OK
```

Restart the backend app in cPanel if needed.

### 8.2 Dependencies changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
git pull
npm install --include=dev --ignore-scripts   # -> added N packages
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

### 8.3 Prisma schema changed

```bash
source "$BACKEND_VENV"
cd "$BACKEND_DIR"
git pull
npm install --include=dev --ignore-scripts
./node_modules/.bin/prisma generate    # -> Generated Prisma Client
./node_modules/.bin/prisma db push     # -> database in sync (back up first)
npm run build
mkdir -p tmp && touch tmp/restart.txt
```

> Never use bare `npx prisma` on cPanel; it can download Prisma 8 and fail.
> Use `./node_modules/.bin/prisma`.

### 8.4 Only env changed

Update **Setup Node.js App → Environment variables** → **Restart**. No rebuild
or `git pull` needed.

Back to [Contents](#contents).

---

<a id="frontend-deploy"></a>
## 9) Frontend deploy

Complete the backend deploy and health check first.

### 9.1 Install dependencies on cPanel

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts   # -> added N packages
```

### 9.2 Build locally (PowerShell)

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack   # -> Compiled successfully
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force   # creates next.zip
```

Use `--webpack`; Turbopack can hit cPanel symlink/thread limits. Do not run
`next dev` between build and zip.

### 9.3 Upload and start

In cPanel **File Manager** → `$FRONTEND_DIR`:

1. Stop the frontend app first.
2. Delete any old `.next` folder completely.
3. Upload `next.zip` and extract it.

Then in cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

ls -la .next/BUILD_ID      # -> file exists
chmod -R u+rwX,go+rX .next
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

Then cPanel → **Setup Node.js App → frontend app → Stop → Start/Restart**.

Verify:

```bash
curl -I "https://$APP_DOMAIN"   # -> HTTP/1.1 200 (or 307)
```

> Never extract a new build over a running app; old HTML can reference old
> hashed chunks and cause `ChunkLoadError` or 500 responses.

Back to [Contents](#contents).

---

<a id="frontend-test"></a>
## 10) Frontend test from cPanel Terminal

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"

node -v                     # -> v22.x
ls -la .next/BUILD_ID       # -> file exists
echo "SERVER:${ERP_SERVER_URL:+set}"    # -> SERVER:set
echo "AUTH:${BETTER_AUTH_URL:+set}"     # -> AUTH:set
echo "DB:${DATABASE_URL:+set}"          # -> DB:set
```

If env values are empty, export the cPanel app values for this test:

```bash
export ERP_SERVER_URL="https://api.example.com"
export BETTER_AUTH_URL="https://app.example.com"
export BETTER_AUTH_SECRET="<stable secret>"
export DATABASE_URL="postgresql://user:pass@localhost:5432/dbname?schema=public"
export CRON_SECRET="<same as backend>"
export TZ=Asia/Dhaka
```

Run Next.js:

```bash
HOSTNAME=127.0.0.1 PORT=3000 node server.js   # -> Ready on http://127.0.0.1:3000
```

In a **second terminal**:

```bash
curl -I http://127.0.0.1:3000/              # -> HTTP/1.1 200/307
curl -I http://127.0.0.1:3000/auth/login    # -> HTTP/1.1 200
curl -i -H "Host: app.example.com" http://127.0.0.1/auth/login   # -> 200 via LiteSpeed
```

Temporary login test when the API domain is not resolving yet:

```bash
export ERP_SERVER_URL="http://127.0.0.1:5000"   # test only; restart server.js
```

Switch back to `https://api.example.com` for production.

Check logs:

```bash
tail -n 80 "$FRONTEND_DIR/stderr.log"
```

Press `Ctrl+C`, then use cPanel **Stop → Start/Restart**. If `.next/BUILD_ID`
is missing, upload and extract a fresh local build.

Back to [Contents](#contents).

---

<a id="frontend-redeploy"></a>
## 11) Frontend redeploy

Push changes from local first.

### 11.1 Code changed

Local PowerShell:

```powershell
cd "C:\path\to\frontend"

Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
npx next build --webpack   # -> Compiled successfully
Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
Compress-Archive -Path .next -DestinationPath next.zip -Force
```

cPanel File Manager: **Stop app** → delete old `.next` → upload `next.zip` →
extract.

cPanel Terminal:

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
git pull
chmod -R u+rwX,go+rX .next
rm -f next.zip
mkdir -p tmp && touch tmp/restart.txt
```

Then **Stop → Start/Restart** and verify:

```bash
curl -I "https://$APP_DOMAIN/auth/login"   # -> HTTP/1.1 200
```

### 11.2 Dependencies changed

```bash
source "$FRONTEND_VENV"
cd "$FRONTEND_DIR"
npm install --include=dev --ignore-scripts
mkdir -p tmp && touch tmp/restart.txt
```

### 11.3 Only env changed

Update **Setup Node.js App → Environment variables** → **Restart**. No rebuild
needed.

Back to [Contents](#contents).

---

<a id="troubleshooting"></a>
## 12) Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Could not resolve host` | DNS A record missing/not propagated | Add A records at the DNS provider; check `nslookup api.example.com 8.8.8.8`; ensure subdomains exist in cPanel Domains |
| Backend returns HTML 404 | Request not reaching Express / wrong mapping | Run [Backend test](#backend-test); check `dist/server.js`; one app per domain; `cat "$HOME/api.example.com/.htaccess"` |
| CSS missing, chunk 404/500, `x-nextjs-cache: STALE` | Old `.next` or old running build | Stop app → delete `.next` → extract fresh zip → start; purge cache; keep `dir: __dirname` in `server.js` |
| `prisma generate` mentions Prisma 8 | Bare `npx prisma` | Use `./node_modules/.bin/prisma generate` |
| `Cannot find module 'qrcode'` or similar | Dependencies missing | `npm install --include=dev --ignore-scripts` in that app directory, restart |
| 500/503 after deploy | Missing env, DB sync, or not restarted | `tail -n 80 "$BACKEND_DIR/stderr.log"` or `tail -n 80 "$FRONTEND_DIR/stderr.log"`; check env vars; restart |
| `.next` permission error (Windows zip) | Wrong file permissions | `chmod -R u+rwX,go+rX "$FRONTEND_DIR/.next"` |
| Login works but API calls fail | Env mismatch | `ERP_SERVER_URL=https://api.example.com`; backend `CLIENT_URL=https://app.example.com`; `BETTER_AUTH_URL=https://app.example.com`; check `/api/health` |

Back to [Contents](#contents).

---

<a id="checklist"></a>
## 13) Checklists

### Backend first

- [ ] Subdomains created in cPanel Domains and at DNS provider
- [ ] `api` A record points to server IP; DNS resolves
- [ ] AutoSSL issued for backend subdomain
- [ ] Backend repo cloned to `repositories/backend-app`
- [ ] Backend Node.js app: Production, root `repositories/backend-app`, URL `api.example.com`, startup `dist/server.js`
- [ ] Backend env vars set (same `DATABASE_URL` + `ENCRYPTION_KEY` when reusing DB)
- [ ] `npm install --include=dev --ignore-scripts`
- [ ] `./node_modules/.bin/prisma generate` and `db push` if new DB
- [ ] `npm run build`; `dist/server.js` exists; app restarted
- [ ] `https://api.example.com/api/health` returns JSON

### Then frontend

- [ ] `app` A record points to server IP; DNS resolves
- [ ] AutoSSL issued for frontend subdomain
- [ ] Frontend repo cloned to `repositories/frontend-app`
- [ ] Frontend Node.js app: Production, root `repositories/frontend-app`, URL `app.example.com`, startup `server.js`
- [ ] Frontend env vars set (`ERP_SERVER_URL`, `BETTER_AUTH_URL`, `DATABASE_URL`, auth secret, SMTP)
- [ ] `npm install --include=dev --ignore-scripts`
- [ ] Local `npx next build --webpack`; `.next` uploaded, extracted, chmodded
- [ ] Frontend app restarted; `https://app.example.com` loads
- [ ] Login tested
- [ ] Settings → Stores: Woo + SteadFast saved and tested
- [ ] Webhook URLs set:
  - Woo: `https://api.example.com/api/webhooks/woo`
  - SteadFast: `https://api.example.com/api/webhooks/steadfast`
- [ ] Status change creates a notification within 5 seconds

### Every redeploy

- [ ] `git push` from local
- [ ] Backend: `git pull` → `npm run build` → restart
- [ ] Backend deps changed: `npm install --include=dev --ignore-scripts`
- [ ] Backend schema changed: `./node_modules/.bin/prisma generate` + reviewed `db push`/migration
- [ ] Frontend: local `next build --webpack` → stop app → replace `.next` → chmod → start
- [ ] Frontend deps changed: `npm install --include=dev --ignore-scripts`
- [ ] Verify `/api/health` and `/auth/login`

Back to [Contents](#contents).
