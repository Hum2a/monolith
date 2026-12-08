# Monolith

**One tower. Everyone adds a single block. It stays.**

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9.14-F69220)](https://pnpm.io/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)

Monolith is a shared, append-only tower. You write a short line (48 characters at most), pick a colour, and the server stacks it on top of everyone else’s. Blocks live in Postgres, so the tower is still there the next time you visit. The page draws them as a 3D stack with a small physics simulation.

There is no hosted demo in this repository. Run it locally with your own [Neon](https://neon.tech) database.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [API](#api)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Licence](#licence)
- [Contact](#contact)

## Features

- One global tower. New blocks get the next index and are never edited through the API.
- A home page that loads the latest blocks and pages backward for older ones.
- A header with the latest index, the block count, “Jump to latest”, and a go-to-index field.
- An add-block modal with a live character count, eight palette colours or a hex colour, and a clear cooldown message.
- Permalinks at `/b/[idx]`, with copy-link and report actions.
- A 24-hour cooldown per browser session, and at most five blocks per hashed IP per UTC day.
- IP addresses are hashed with a salt and are not stored raw.
- Anonymous session via an `httpOnly` cookie (`gsid`) issued by the Next.js app.

## Tech stack

| Piece | Choice |
| --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Data on the client | TanStack Query |
| Tower rendering | Matter.js |
| Validation | Zod, shared by the web app and the API |
| API | Cloudflare Workers, Hono |
| Database | Neon Postgres, Drizzle ORM |
| Monorepo | pnpm workspaces |

## Project structure

```text
monolith/
├── apps/
│   ├── web/                 # Next.js UI (the app you open)
│   └── api/                 # Cloudflare Worker
│       ├── drizzle/         # SQL migrations
│       └── src/
├── packages/
│   └── shared/              # Zod schemas and shared types
├── docs/                    # Architecture, development, API, deployment
└── .cursor/rules/           # Engineering constraints for this repo
```

| Path | What it is |
| --- | --- |
| `apps/web/src/app/page.tsx` | The tower |
| `apps/web/src/app/b/[idx]/page.tsx` | One block |
| `apps/web/src/app/api/session/route.ts` | Sets the `gsid` cookie |
| `apps/api/src/routes/blocks.ts` | List and create blocks, cooldown, rate limit |
| `apps/api/src/db/schema.ts` | `blocks`, `block_reports`, `app_config` |
| `packages/shared/src/schemas.ts` | Content and colour rules |

A few files at the repository root (`next.config.ts`, `public/`, `app/favicon.ico`, `package-lock.json`) are leftovers from the initial scaffold. Day-to-day commands use `apps/web` and `pnpm-lock.yaml`.

More detail: [docs/architecture.md](docs/architecture.md).

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- pnpm 9.14.2 (`corepack enable` will pick up the version pinned in `package.json`)
- A Neon Postgres database (the Worker uses the Neon HTTP driver)

A Cloudflare account is only needed when you deploy the API.

### Install

```bash
corepack enable
pnpm install
```

### Environment

Create the API local secrets file and the web env file. Both examples contain placeholders only.

```bash
cp apps/api/.dev.vars.example apps/api/.dev.vars
cp apps/web/.env.example apps/web/.env.local
```

`apps/api/.dev.vars`:

```bash
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
IP_SALT=replace-with-a-long-random-string
WEB_ORIGIN=http://localhost:3000
```

`apps/web/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8787/api
```

| Variable | Where | What to put |
| --- | --- | --- |
| `DATABASE_URL` | API | Neon connection string. Required. |
| `IP_SALT` | API | A long random string used when hashing IPs. Set it before anyone else can reach the API. |
| `WEB_ORIGIN` | API | Browser origin allowed by CORS. Local default is `http://localhost:3000`. |
| `NEXT_PUBLIC_API_URL` | Web | Worker base URL, including `/api`. |

Do not commit `.dev.vars` or `.env.local`.

### Migrate and run

```bash
pnpm db:migrate
pnpm dev
```

`pnpm dev` starts both apps. Separately: `pnpm dev:api` on port 8787 and `pnpm dev:web` on port 3000.

Open [http://localhost:3000](http://localhost:3000) and add a block. The same browser cannot add another for 24 hours.

Step-by-step notes, including how migrations are applied: [docs/development.md](docs/development.md).

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Web and API together |
| `pnpm dev:web` | Next.js dev server |
| `pnpm dev:api` | Wrangler dev server |
| `pnpm build` | Build every package that defines `build` (the web app) |
| `pnpm typecheck` | `tsc --noEmit` in web, API, and shared |
| `pnpm test` | Vitest (schema and sanitiser tests) |
| `pnpm lint` | ESLint in each package |
| `pnpm db:generate` | Generate a Drizzle migration |
| `pnpm db:migrate` | Apply SQL files in `apps/api/drizzle/` |
| `pnpm --filter web start` | Run the production Next.js server |
| `pnpm --filter api deploy` | Deploy the Worker with Wrangler |

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/stats` | Latest index, total blocks, cooldown hours |
| GET | `/api/blocks/latest?limit=100` | Newest blocks |
| GET | `/api/blocks/before?cursorIdx=N&limit=100` | Older blocks |
| GET | `/api/blocks/after?cursorIdx=N&limit=100` | Newer blocks |
| GET | `/api/blocks/by-idx?idx=N` | One block |
| POST | `/api/blocks` | Add a block. Body: `{ "content", "color"? }` |
| POST | `/api/reports` | Report a block. Body: `{ "blockIdx", "reason"? }` |

Responses use `{ "ok": true, ... }` or `{ "ok": false, "code": "..." }`. Writes need a session (`X-Session-ID` or the `gsid` cookie). The full contract, limits, and error codes are in [docs/api.md](docs/api.md).

## Deployment

Deploy the Worker with `pnpm --filter api deploy`, run migrations against the production Neon database, and run the Next.js app with `NEXT_PUBLIC_API_URL` pointed at that Worker. Set `DATABASE_URL` and `IP_SALT` as Worker secrets, and set `WEB_ORIGIN` to the public site origin.

This repo does not define a Pages project or a CI workflow. The walkthrough is [docs/deployment.md](docs/deployment.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports go through [SECURITY.md](SECURITY.md), not the public issue tracker.

The files in [`.cursor/rules/`](.cursor/README.md) are the engineering rules the code was written against. [docs/architecture.md](docs/architecture.md) says where the running code and those notes differ.

## Licence

[MIT](LICENSE). Copyright (c) 2026 Humza Butt.

## Contact

Humza Butt — GitHub [@Hum2a](https://github.com/Hum2a) — [Hum2a/monolith](https://github.com/Hum2a/monolith).

Questions about running the project: [SUPPORT.md](SUPPORT.md).
