# Neon Database

## Connection

- Use `DATABASE_URL` from environment (Neon connection string).
- Prefer **Neon serverless driver** (`@neondatabase/serverless`) for Workers compatibility.
- Use pooled connection (connection string includes `?sslmode=require`).

## Drizzle

- All DB queries go through Drizzle ORM.
- Schema defined in `packages/shared` or `apps/api` (schema in api, types in shared).

## Transactions

- Allocate next `idx` inside a transaction:
  1. `BEGIN`
  2. `SELECT COALESCE(MAX(idx), 0) + 1 AS next_idx`
  3. `INSERT` block with `next_idx`
  4. `COMMIT`
- Prevents duplicate `idx` under concurrent writes.
