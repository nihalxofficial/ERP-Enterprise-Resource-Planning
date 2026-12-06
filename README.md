# Commerce ERP Frontend (`erp`)

Next.js 16 (App Router + Server Actions + HeroUI v3) frontend for the Commerce ERP platform.

## Architecture & Documentation
- Full system documentation (architecture, security, RBAC permissions, platform integrations, backup/restore, flows, scenarios, and FAQ): [SYSTEM_DOCUMENTATION.md](../docs/SYSTEM_DOCUMENTATION.md)
- Frontend coding rules: [AGENTS.md](./AGENTS.md)

## Running Locally
```bash
# 1. Start Express + Prisma backend (port 5000)
cd ../erp-server
npm run dev

# 2. Start Next.js frontend (port 3000)
cd ../erp
npm run dev
```
