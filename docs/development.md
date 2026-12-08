# Development

## Prerequisites

- Node.js 20.9 or newer. Next.js 16 does not run on Node 18.
- pnpm 9.14.2. The repo pins this in the root `packageManager` field. Enable Corepack and it will select that version:

  ```bash
  corepack enable
  ```

- A [Neon](https://neon.tech) Postgres database. Migrations use `pg`, but the Worker connects with `@neondatabase/serverless`, which expects a Neon connection string.
- A Cloudflare account only if you deploy the Worker. Local `wrangler dev` does not need one for the default setup.

## Install

From the repository root:

```bash
pnpm install
```

## Environment

The API reads secrets from `apps/api/.dev.vars` when you run `pnpm dev:api`. That file is gitignored.

```bash
cp apps/api/.dev.vars.example apps/api/.dev.vars
```

| Variable | Required locally | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon connection string. Include `sslmode=require`. |
| `IP_SALT` | Yes, before sharing the server | Secret mixed into the SHA-256 IP hash. Use a long random string. |
| `WEB_ORIGIN` | No | CORS origin. Defaults to `http://localhost:3000`. `wrangler.toml` sets the same value for the `development` environment. |

`TURNSTILE_SECRET` is optional and unused by the current handler. Leave it unset.

The web app:

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API base, including the `/api` prefix. Default `http://localhost:8787/api`. |

Next inlines `NEXT_PUBLIC_*` at build time. Restart `pnpm dev:web` after changing it.

## Database

```bash
pnpm db:migrate
```

That runs `apps/api/src/db/migrate.ts`, which executes every `.sql` file in `apps/api/drizzle/` in filename order. It expects `DATABASE_URL` in the environment. You can also pass it for one command:

```bash
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require" pnpm db:migrate
```

There is no migrations history table. The initial migration uses `IF NOT EXISTS`, so running it again against the same database is the intended way to re-apply it. Do not edit `0000_initial.sql` after it has been applied. Add a new file and regenerate with:

```bash
pnpm db:generate
```

`db:generate` is Drizzle Kit. Point it at the same `DATABASE_URL` if you want Kit to compare against a live database; the checked-in config falls back to `postgresql://localhost:5432/monolith` only as a placeholder.

## Run

Two processes:

```bash
pnpm dev:api   # http://localhost:8787
pnpm dev:web   # http://localhost:3000
```

Or both:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), add a block, and confirm a row exists. A second add from the same browser within 24 hours should show the cooldown message.

## Commands

| Command | What it runs |
| --- | --- |
| `pnpm dev` | Web and API in parallel |
| `pnpm dev:web` | `next dev` in `apps/web` |
| `pnpm dev:api` | `wrangler dev` in `apps/api` |
| `pnpm build` | `build` in every package that defines it. The web package builds with `next build`. The API package has no `build` script. |
| `pnpm typecheck` | `tsc --noEmit` in `web`, `api`, and `shared` |
| `pnpm test` | Vitest in `api` and `shared` |
| `pnpm lint` | ESLint in each package |
| `pnpm db:generate` | `drizzle-kit generate` |
| `pnpm db:migrate` | Apply SQL files in `apps/api/drizzle/` |
| `pnpm --filter web start` | `next start` after a web build |
| `pnpm --filter api deploy` | `wrangler deploy` |

Tests today cover content sanitising and the Zod schema (`packages/shared/src/schemas.test.ts`, `apps/api/src/validation.test.ts`). They do not boot the Worker or Postgres.

## Layout while you are editing

```text
apps/web/src/app/page.tsx              Home tower
apps/web/src/app/b/[idx]/page.tsx      Permalink
apps/web/src/app/api/session/route.ts  gsid cookie
apps/web/src/components/               Header, modal, physics, cards
apps/web/src/lib/api.ts                Browser API client
apps/api/src/index.ts                  Hono app and CORS
apps/api/src/routes/                   blocks, stats, reports
apps/api/src/db/schema.ts              Drizzle tables
packages/shared/src/schemas.ts         Validation shared by both apps
```

See [architecture.md](architecture.md) for how a request moves through those files, and [api.md](api.md) for the HTTP contract.
