# Bowi Tours

Monorepo for Bowi Africa Tours & Travel, deployed as two independent Appwrite Sites on the same
Appwrite project (`688b545c00075b9b953e`, self-hosted at `cloud.novabusiness.one`).

| App | Directory | Service | Domain |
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

Both apps run in Docker on the dev server (`194.163.154.82`) behind the host nginx, with TLS from
certbot. Appwrite (`cloud.novabusiness.one`) is still the backend. Files are in [`deploy/`](deploy).

```bash
tar --exclude=node_modules --exclude=.svelte-kit --exclude=build --exclude='.env*' -cf - apps deploy \
  | ssh joshua@194.163.154.82 'tar -xf - -C ~/bowi'
ssh joshua@194.163.154.82 'cd ~/bowi/deploy && docker compose up -d --build'
```

`web` listens on `127.0.0.1:4301` and `admin` on `127.0.0.1:4302`.

## Access

The dashboard and all writes to Appwrite require the user label `admin` (Appwrite console → Auth → user → Labels).
Visitors can read tours, destinations, testimonials and images, and can only create contact messages,
booking requests and newsletter sign-ups.
