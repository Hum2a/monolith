# Cursor Rules for Global Stack

This directory contains binding engineering rules for the Global Stack project. **All changes must respect these rules.**

## Rule Files

| File | Purpose |
|------|---------|
| `rules/00-principles.md` | Core principles: TypeScript, server-authoritative validation, no raw IP, cursor pagination, append-only blocks |
| `rules/10-naming-conventions.md` | Filenames, components, functions, DB columns, API routes, Zod schemas |
| `rules/20-repo-structure.md` | Folder structure, shared package usage, import boundaries |
| `rules/30-db-schema.md` | Drizzle schema, migrations policy, indexes, constraints |
| `rules/40-api-contract.md` | API spec, response envelopes, error codes |
| `rules/50-cloudflare-worker.md` | Hono, Worker bindings, CORS, cache headers |
| `rules/60-neon.md` | Neon connection, pooled driver, Drizzle, transactions |
| `rules/70-frontend.md` | App Router, TanStack Query, accessibility, character counter |
| `rules/80-security-abuse.md` | Cooldown, rate limits, sanitization, reports, Turnstile |
| `rules/90-testing.md` | Vitest, unit tests for validation and cooldown |

## Usage

When generating or modifying code, always consult the relevant rule files. Never violate these constraints.
