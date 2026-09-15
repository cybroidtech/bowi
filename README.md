# Bowi Tours

Monorepo for Bowi Africa Tours & Travel, deployed as two independent Appwrite Sites on the same
Appwrite project (`688b545c00075b9b953e`, self-hosted at `cloud.novabusiness.one`).

| App | Directory | Appwrite site | Domain |
|---|---|---|---|
| Public tours site | [`apps/web`](apps/web) | `web` | bowitours.com |
| Admin dashboard | [`apps/admin`](apps/admin) | `admin` | dash.bowitours.com |

Each app is self-contained (own `package.json`, own lockfile, own `.env`) — there is no shared
npm/pnpm workspace linking. Appwrite Sites builds each one independently from its `path` in the
root [`appwrite.json`](appwrite.json).

## Local development

```bash
npm run install:web && npm run dev:web     # apps/web on :5173
npm run install:admin && npm run dev:admin # apps/admin
```

Each app needs its own `.env` — see `apps/web/README.md` / `apps/admin/SETUP.md` for the required
`PUBLIC_APPWRITE_*` variables.

## Deploying

```bash
appwrite push sites --site-id web
appwrite push sites --site-id admin
```
