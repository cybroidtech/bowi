# Bowi Tours

Monorepo for Bowi Africa Tours & Travel: two SvelteKit apps that share one self-hosted Appwrite
project for data, sign-in and file storage.

| App | Directory | Docker service | Domain |
|---|---|---|---|
| Public tours site | [`apps/web`](apps/web) | `web` | bowitours.com |
| Admin dashboard | [`apps/admin`](apps/admin) | `admin` | dash.bowitours.com |

Each app is self-contained (own `package.json`, own lockfile, own `.env`) — there is no shared
npm/pnpm workspace linking.

## Local development

```bash
npm run install:web && npm run dev:web     # apps/web on :5173
npm run install:admin && npm run dev:admin # apps/admin
```

Each app needs its own `.env` — see `apps/web/README.md` / `apps/admin/SETUP.md` for the required
`PUBLIC_APPWRITE_*` variables.

## Deploying

Both apps run in Docker behind nginx, with TLS from certbot. The files are in [`deploy/`](deploy):
`docker-compose.yml` builds both apps and `nginx-bowi.conf` is the site configuration.

Set `DEPLOY_HOST` to the SSH target of the server (ask a maintainer), then:

```bash
tar --exclude=node_modules --exclude=.svelte-kit --exclude=build --exclude='.env*' -cf - apps deploy \
  | ssh "$DEPLOY_HOST" 'mkdir -p ~/bowi && tar -xf - -C ~/bowi'
ssh "$DEPLOY_HOST" 'cd ~/bowi/deploy && docker compose up -d --build'
```

`web` listens on `127.0.0.1:4301` and `admin` on `127.0.0.1:4302`. Pushing to GitHub does not deploy.

## Access

The dashboard requires the user label `admin` (Appwrite console → Auth → user → Labels), and so does
changing or reading private data. Visitors can read tours, destinations, testimonials and images, and
can create (but not read) contact messages, booking requests and newsletter sign-ups.
