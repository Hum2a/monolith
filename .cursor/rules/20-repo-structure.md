# Repository Structure

## Monorepo Layout

```
monolith/
├── apps/
│   ├── web/                 # Next.js frontend
│   │   └── src/
│   │       └── app/
│   │           ├── page.tsx
│   │           ├── layout.tsx
│   │           ├── add/
│   │           ├── b/[idx]/
│   │           └── api/
│   └── api/                 # Cloudflare Worker
│       └── src/
│           ├── index.ts
│           ├── routes/
│           ├── db/
│           └── drizzle/
├── packages/
│   └── shared/
│       └── src/
│           ├── index.ts
│           ├── schemas.ts
│           └── types.ts
├── .cursor/
├── pnpm-workspace.yaml
└── package.json
```

## Shared Package

- All shared types, Zod schemas, and constants live in `packages/shared`.
- Both `apps/web` and `apps/api` depend on `@repo/shared`.
- No cross-imports: `apps/web` must NOT import from `apps/api` and vice versa.

## Import Boundaries

- `apps/web` → `@repo/shared` ✓
- `apps/api` → `@repo/shared` ✓
- `apps/web` → `apps/api` ✗
- `apps/api` → `apps/web` ✗
