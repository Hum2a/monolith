# Database Schema

## Tables (Drizzle)

### blocks

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGSERIAL | PRIMARY KEY |
| idx | BIGINT | NOT NULL UNIQUE |
| content | TEXT | NOT NULL |
| color | TEXT | NULL |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT now() |
| session_id | TEXT | NOT NULL |
| ip_hash | TEXT | NOT NULL |
| is_deleted | BOOLEAN | NOT NULL DEFAULT false |

**Indexes:**
- UNIQUE(idx)
- INDEX(created_at DESC)
- INDEX(session_id, created_at DESC)
- INDEX(ip_hash, created_at DESC)

### block_reports

| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGSERIAL | PRIMARY KEY |
| block_idx | BIGINT | NOT NULL (references blocks(idx)) |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT now() |
| session_id | TEXT | NOT NULL |
| ip_hash | TEXT | NOT NULL |
| reason | TEXT | NULL |

**Indexes:**
- INDEX(block_idx, created_at DESC)

### app_config

| Column | Type | Constraints |
|--------|------|-------------|
| key | TEXT | PRIMARY KEY |
| value | JSONB | NOT NULL |

## Migration Policy

- Migrations live in `apps/api/drizzle/`.
- Never edit old migrations.
- New schema changes = new migration file.
- Run migrations via `pnpm --filter api db:migrate` or equivalent.

## Invariants

- `idx` is sequential; allocated in a transaction via `SELECT COALESCE(MAX(idx), 0) + 1`.
- Only append new blocks; no content updates (except soft delete).
