# cPanel Deployment Guide (Next.js + Express)

Universal guide for deploying and updating **Next.js (Tailwind CSS v4 / HeroUI v3 / Prisma)** + **Express (TypeScript / Prisma)** projects on **cPanel (CloudLinux / LiteSpeed)**.

---

## Part 1: Deploy from Scratch

### 1. Required Project Files (Before Git Push)

- **Backend `package.json`:**
  ```json
  {
    "main": "dist/server.js",
    "engines": { "node": "22.x" },
    "scripts": {
      "build": "tsc",
      "start": "node dist/server.js",
      "postinstall": "node -e \"if (require('fs').existsSync('prisma.config.ts')) require('child_process').execSync('npx prisma generate', { stdio: 'inherit' })\""
    }
  }
  ```

- **Frontend `package.json`** (install `@tailwindcss/postcss` so `--webpack` compiles Tailwind v4 + HeroUI CSS):
  ```bash
  npm i -D @tailwindcss/postcss
  ```
  ```json
  {
    "engines": { "node": "22.x" },
    "scripts": {
      "build": "next build",
      "start": "next start",
      "postinstall": "node -e \"if (require('fs').existsSync('prisma.config.ts')) require('child_process').execSync('npx prisma generate', { stdio: 'inherit' })\""
    }
  }
  ```

- **Frontend `postcss.config.mjs`:**
  ```js
  export default {
    plugins: {
      "@tailwindcss/postcss": {},
    },
  };
  ```

- **Frontend `server.js`** (forces Production mode because CloudLinux `nodevenv` injects `NODE_ENV=development`):
  ```js
  process.env.NODE_ENV = "production";
  const { createServer } = require("node:http");
  const next = require("next");

  const hostname = process.env.HOSTNAME || "0.0.0.0";
  const port = Number(process.env.PORT) || 3000;

  const app = next({ dev: false, hostname, port });
  const handle = app.getRequestHandler();

  app
    .prepare()
    .then(() => {
      createServer((req, res) => handle(req, res)).listen(port, hostname, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start Next.js server:", err);
      process.exit(1);
    });
  ```

---

### 2. Domain, DNS & SSL

1. In **cPanel → Domains**, create subdomains (e.g. `api.yourdomain.com` and `app.yourdomain.com`).
2. Get your cPanel server IP in **cPanel Terminal**:
   ```bash
   hostname -I
   ```
3. In your active DNS panel (**Hostinger / Namecheap / Cloudflare**), add **`A` Records** pointing `api` and `app` to that server IP.
4. Once DNS resolves, run **cPanel → SSL/TLS Status → Run AutoSSL**. *(If using Cloudflare, temporarily set DNS Only / Grey Cloud while running AutoSSL.)*

---

### 3. Git Clone on cPanel

Run in **cPanel Terminal**:

```bash
mkdir -p ~/repositories && cd ~/repositories
```

```bash
git clone <BACKEND_REPO_URL> backend
```

```bash
git clone <FRONTEND_REPO_URL> frontend
```

---

### 4. Create Node.js Apps in cPanel

Open **cPanel → Setup Node.js App → Create Application**:

- **Backend App:**
  - **Node.js version:** `22`
  - **Application mode:** `Production`
  - **Application root:** `repositories/backend`
  - **Application URL:** `api.yourdomain.com`
  - **Application startup file:** `dist/server.js`
  - **Environment variables:** Add your project's backend env vars, then **Create / Save**.

- **Frontend App:**
  - **Node.js version:** `22`
  - **Application mode:** `Production`
  - **Application root:** `repositories/frontend`
  - **Application URL:** `app.yourdomain.com`
  - **Application startup file:** `server.js`
  - **Environment variables:** Add your project's frontend env vars, then **Create / Save**.

---

### 5. Backend Install & Build (cPanel Terminal)

Activate virtual env and install (`--include=dev` is required when `NODE_ENV=production` skips `@types/*` and `typescript`):

```bash
source ~/nodevenv/repositories/backend/22/bin/activate && cd ~/repositories/backend && npm install --include=dev --ignore-scripts
```

*(If using Prisma)* generate client and push schema:

```bash
npx prisma generate && npx prisma db push
```

Build and start/restart:

```bash
npm run build && mkdir -p tmp && touch tmp/restart.txt
```

Verify Backend:

```bash
curl -sS https://api.yourdomain.com/
```

---

### 6. Frontend Install, Local Webpack Build & Upload

1. **In cPanel Terminal** (install dependencies + Prisma if used):
   ```bash
   source ~/nodevenv/repositories/frontend/22/bin/activate && cd ~/repositories/frontend && npm install --include=dev --ignore-scripts
   ```
   *(If using Prisma)*:
   ```bash
   npx prisma generate
   ```

2. **On Local PC (PowerShell)** — build with `--webpack` (avoids cPanel `EAGAIN` thread limits and Turbopack symlink issues):
   ```powershell
   Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
   npx next build --webpack
   Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
   Compress-Archive -Path .next -DestinationPath next.zip -Force
   ```

3. **In cPanel File Manager** (Settings → enable `Show Hidden Files`):
   - Upload `next.zip` into `~/repositories/frontend/` and **Extract**.

4. **In cPanel Terminal** (fix directory permissions from Windows zip & restart):
   ```bash
   cd ~/repositories/frontend && chmod -R u+rwX,go+rX .next && rm -f next.zip && mkdir -p tmp && touch tmp/restart.txt
   ```

5. Check logs if any `500`/`503` appears:
   ```bash
   tail -n 40 ~/repositories/frontend/stderr.log
   ```

---

## Part 2: Redeploy / Update After Code Changes

After pushing your changes to GitHub (`git push`), **do not `git clone` again** — use `git pull` and repeat only the steps needed for what changed.

### A. Backend Code Changed (`repositories/backend`)

Run in **cPanel Terminal**:

```bash
source ~/nodevenv/repositories/backend/22/bin/activate && cd ~/repositories/backend && git pull && npm run build && mkdir -p tmp && touch tmp/restart.txt
```

- **If you added new npm packages**, run before `npm run build`:
  ```bash
  npm install --include=dev --ignore-scripts
  ```
- **If you changed Prisma schema**, run before `npm run build` (and push DB after):
  ```bash
  npx prisma generate && npx prisma db push
  ```

---

### B. Frontend Code Changed (`repositories/frontend`)

1. **On Local PC (PowerShell)** — rebuild `--webpack` `.next` and zip:
   ```powershell
   Remove-Item -Recurse -Force .next, next.zip -ErrorAction SilentlyContinue
   npx next build --webpack
   Remove-Item -Recurse -Force .next/cache -ErrorAction SilentlyContinue
   Compress-Archive -Path .next -DestinationPath next.zip -Force
   ```

2. **In cPanel File Manager**:
   - Delete the old `.next` folder in `~/repositories/frontend/`.
   - Upload and **Extract** the new `next.zip`.

3. **In cPanel Terminal** — pull code, fix `.next` permissions, and restart:
   ```bash
   cd ~/repositories/frontend && git pull && chmod -R u+rwX,go+rX .next && rm -f next.zip && mkdir -p tmp && touch tmp/restart.txt
   ```

- **If you added new npm packages**, run in cPanel Terminal (with virtualenv active):
  ```bash
  source ~/nodevenv/repositories/frontend/22/bin/activate && cd ~/repositories/frontend && npm install --include=dev --ignore-scripts
  ```
- **If you changed Prisma schema**, run in cPanel Terminal (with virtualenv active):
  ```bash
  npx prisma generate
  ```
