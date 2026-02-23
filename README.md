# Global Stack — Infinite Community Tower

A gimmicky, revisit-worthy website where everyone adds **one block** to a single infinite tower. Blocks are persistent and globally visible.

## Tech Stack

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind + TanStack Query + Zod
- **Backend**: Cloudflare Workers + Hono
- **Database**: Neon Postgres + Drizzle ORM
- **Deployment**: Cloudflare Pages (web) + Cloudflare Workers (API)

## Project Structure

```
monolith/
├── apps/
│   ├── web/          # Next.js frontend
│   └── api/          # Cloudflare Worker API
├── packages/
│   └── shared/       # Types, Zod schemas
└── .cursor/          # Engineering rules (binding)
```

## Prerequisites

- Node.js 18+
- pnpm 9+
- Neon Postgres account
- Cloudflare account (for deployment)

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

**API (Cloudflare Worker)**

Copy the example and fill in values:

```bash
cp apps/api/.dev.vars.example apps/api/.dev.vars
```

Edit `apps/api/.dev.vars`:

```
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
IP_SALT=your-random-salt-for-ip-hashing
```

**Web**

Create `apps/web/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8787/api
```

### 3. Run migrations

```bash
DATABASE_URL="your-neon-connection-string" pnpm db:migrate
```

### 4. Run locally

**Terminal 1 — API**

```bash
pnpm dev:api
```

API runs at `http://localhost:8787`.

**Terminal 2 — Web**

```bash
pnpm dev:web
```

Web runs at `http://localhost:3000`.

## Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run both web and API in parallel |
| `pnpm dev:web` | Run Next.js dev server |
| `pnpm dev:api` | Run Wrangler dev (API) |
| `pnpm build` | Build all packages |
| `pnpm typecheck` | Type-check all packages |
| `pnpm test` | Run tests |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Run migrations |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/stats` | Latest idx, total blocks, cooldown |
| GET | `/api/blocks/latest?limit=100` | Newest blocks |
| GET | `/api/blocks/before?cursorIdx=N&limit=100` | Older blocks |
| GET | `/api/blocks/after?cursorIdx=N&limit=100` | Newer blocks |
| GET | `/api/blocks/by-idx?idx=N` | Single block |
| POST | `/api/blocks` | Add block (body: `{ content, color? }`) |
| POST | `/api/reports` | Report block (body: `{ blockIdx, reason? }`) |

## Session & Identity

- Session ID is set via cookie `gsid` (httpOnly) from `/api/session`.
- For cross-origin API calls, pass `X-Session-ID` header.
- IP is hashed (never stored raw) for rate limiting.

## Rules

All code must follow the rules in `.cursor/`. See [.cursor/README.md](.cursor/README.md).
