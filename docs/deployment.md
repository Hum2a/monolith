# Deployment

Monolith is two services: a Next.js server and a Cloudflare Worker in front of Neon. This repository does not ship a GitHub Action, a Cloudflare Pages project file, or an OpenNext adapter. Deploy from your own accounts. There is no public hosted demo in the repo.

Set production secrets in the host’s dashboard or CLI. Do not bake them into the git history.

## 1. Database

Create a Neon Postgres database and run the SQL from a trusted machine:

```bash
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require" pnpm db:migrate
```

Use the Neon connection string the Worker will use, including `sslmode=require`. Apply migrations before you send traffic at a new schema.

## 2. API (Cloudflare Worker)

The Worker is `apps/api`, Wrangler name `monolith-api` (`apps/api/wrangler.toml`).

From the repo root, after `pnpm install`:

```bash
pnpm --filter api deploy
```

Wrangler will ask you to log in. Then set the bindings the code reads:

| Name | How | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Secret | Neon connection string. |
| `IP_SALT` | Secret | Long random string. Changing it resets the IP throttle, because hashes will no longer match. |
| `WEB_ORIGIN` | Plain variable | Origin of the web app, for CORS. Example shape: `https://tower.example.com`. No trailing path. |

`wrangler.toml` sets `WEB_ORIGIN` only for the `development` environment (`http://localhost:3000`). A production deploy needs its own value. The Worker falls back to `http://localhost:3000` when the variable is missing, which will reject browser calls from any other origin.

Local equivalent of the secrets file is `apps/api/.dev.vars`. Wrangler does not upload that file on deploy.

Check a read after deploy:

```bash
curl -sS "https://<your-worker-host>/api/stats"
```

A healthy body looks like `{"ok":true,"latestIdx":0,"totalBlocks":0,"cooldownHours":24}` on an empty tower.

`GET` and `POST` are the only methods the app registers, plus CORS `OPTIONS`.

## 3. Web (Next.js)

Build and start the Node server:

```bash
# NEXT_PUBLIC_API_URL is inlined into the client bundle at build time.
NEXT_PUBLIC_API_URL="https://<your-worker-host>/api" pnpm --filter web build
pnpm --filter web start
```

The process listens on port 3000 unless you set `PORT`. Put it behind whatever host you use, and set the Worker’s `WEB_ORIGIN` to that public origin.

The original project notes name Cloudflare Pages as the intended web host. Nothing in the tree configures Pages (no adapter, no `pages` build command, no workflow). A stock `next build` targets the Node server. If you later put the app on Pages or another edge runtime, that needs an adapter this repo does not include yet.

The session cookie is `Secure` when `NODE_ENV` is `production`, so the site needs HTTPS for the browser to store `gsid`.

## 4. Smoke test

1. Open the site, confirm the header loads a block count (zero is fine).
2. Add a block. It should appear on the tower and in `GET /api/blocks/latest`.
3. Add another immediately. The modal should show the 24-hour cooldown.
4. Open `/b/1` (or whatever index you created) and copy the permalink.

## Rolling back

The Worker deploy is a Wrangler deployment; roll back from the Cloudflare dashboard or a previous `wrangler` version. The database migration runner has no down migration. Restore from a Neon snapshot if a later SQL file must be undone. Do not edit `apps/api/drizzle/0000_initial.sql` in place.
