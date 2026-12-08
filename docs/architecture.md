# Architecture

Monolith is one shared tower. Every visitor may add a single short message, the server gives it the next index, and everyone else can scroll the same stack.

```text
Browser (Next.js, apps/web)
  │  GET /api/session          sets httpOnly cookie gsid
  │  X-Session-ID + fetch
  ▼
Cloudflare Worker (Hono, apps/api)
  │  Zod validation, cooldown, IP hash
  ▼
Neon Postgres (Drizzle over the Neon HTTP driver)
```

The physics simulation never runs on the server. Matter.js draws the blocks the API already stored.

## Packages

| Path | Role |
| --- | --- |
| `apps/web` | Next.js App Router UI. Home page, permalink page, session route. |
| `apps/api` | Worker: routes, Drizzle schema, SQL migrations. |
| `packages/shared` | Zod schemas and shared TypeScript types (`@repo/shared`). |

`apps/web` and `apps/api` both depend on `@repo/shared`. They do not import each other. The browser talks to the Worker over HTTP.

The repository root also contains a leftover Next.js scaffold (`next.config.ts`, `postcss.config.mjs`, `public/*.svg`, `app/favicon.ico`, `package-lock.json`). `pnpm dev` does not use those. The app that runs is `apps/web`, and the lockfile to install from is `pnpm-lock.yaml`.

## What a visitor can do

- Read the latest blocks and page backward through older ones. The home page loads 100 at a time and asks for the next older page when a sentinel scrolls into view.
- See the latest index and the number of blocks that are not soft-deleted. The header refetches stats every 15 seconds.
- Add a block from the modal: 1–48 characters after trimming, optional colour.
- Jump to the latest block, or open `/b/[idx]` for a permalink. From a permalink, “View in tower” goes to `/?scrollTo=<idx>`.
- Copy a permalink or file a report. A report is a row in `block_reports`. Nothing in the API hides a block because of reports.

There is no `/add` route. Adding a block is the modal on `/`.

## Blocks

A block row stores `idx`, `content`, `color`, `created_at`, `session_id`, `ip_hash`, and `is_deleted`. Reads filter `is_deleted = false`. There is no public endpoint that updates or deletes a block. Content is append-only.

`idx` comes from the Postgres sequence `blocks_idx_seq`, used as the column default. The Worker uses the Neon HTTP driver, which does not run multi-statement transactions, so the code does not allocate the index with `SELECT MAX(idx) + 1` inside a transaction. The sequence is what keeps indexes unique under concurrent inserts.

Soft-deleted rows stay in the table. They drop out of stats, lists, and permalink lookups.

## Identity and limits

The Next.js route `GET /api/session` creates a UUID, stores it in the `gsid` cookie (`httpOnly`, `SameSite=Lax`, one year, `Secure` in production), and returns the same id to the client. The web app sends that id on API calls as `X-Session-ID`. The Worker accepts either that header or a `gsid` cookie.

Posting a block or a report requires a session. Read endpoints do not.

Limits enforced in `apps/api/src/routes/blocks.ts`:

| Limit | Rule |
| --- | --- |
| Cooldown | One block per `session_id` in the last 24 hours. Response code `COOLDOWN` (429). |
| IP throttle | At most 5 blocks per `ip_hash` since 00:00 UTC. Response code `RATE_LIMIT` (429). |

The client IP is taken from `cf-connecting-ip`, then `x-forwarded-for`, and is hashed with SHA-256 as `ip + IP_SALT`. The raw address is not written to Postgres. If `IP_SALT` is unset, the Worker falls back to a built-in default. Set a real salt before anyone else can reach the API.

`app_config` exists in the schema and is not read by the Worker. The cooldown is the constant `COOLDOWN_HOURS`.

## Colour and text

`packages/shared` strips ASCII control characters, trims, and requires 1–48 characters. Colour is optional: a `#RRGGBB` hex code or one of `peach`, `mint`, `sky`, `lavender`, `coral`, `sage`, `cream`, `slate`. The web modal uses the same schema before it calls the API. The Worker parses the body again.

The schema also allows an optional `turnstileToken`. The Worker type has an optional `TURNSTILE_SECRET`. The POST handler does not call Turnstile.

## Pagination

Lists are cursors on `idx`, not SQL offsets.

| Endpoint | Order |
| --- | --- |
| `GET /api/blocks/latest` | Highest `idx` first |
| `GET /api/blocks/before?cursorIdx=` | `idx` less than the cursor, highest first |
| `GET /api/blocks/after?cursorIdx=` | `idx` greater than the cursor, lowest first |

`limit` defaults to 100 and is capped at 200. The home page uses `latest` and `before`. `after` is implemented on the client in `apps/web/src/lib/api.ts` and is not called by the current pages.

`/api/stats` and `/api/blocks/latest` send `Cache-Control: public, s-maxage=5, stale-while-revalidate=15`.

## Where the engineering rules live

[`.cursor/rules/`](../.cursor/README.md) records the constraints the project was written against: TypeScript, server-side Zod, no raw IPs, cursor pagination, append-only blocks, Hono on Workers, Neon, and the Next.js UI. Those files stay in `.cursor/` so the editor rules keep working.

Two of those notes describe an earlier plan, not the current code:

- Index allocation is the sequence above, not a `MAX(idx) + 1` transaction.
- Turnstile is not enforced, and `app_config` does not configure the cooldown.
