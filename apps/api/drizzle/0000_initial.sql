CREATE SEQUENCE IF NOT EXISTS blocks_idx_seq;

CREATE TABLE IF NOT EXISTS "blocks" (
  "id" bigserial PRIMARY KEY NOT NULL,
  "idx" bigint NOT NULL DEFAULT nextval('blocks_idx_seq'),
  "content" text NOT NULL,
  "color" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "session_id" text NOT NULL,
  "ip_hash" text NOT NULL,
  "is_deleted" boolean DEFAULT false NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "blocks_idx_unique" ON "blocks" ("idx");
CREATE INDEX IF NOT EXISTS "blocks_created_at_idx" ON "blocks" ("created_at" DESC);
CREATE INDEX IF NOT EXISTS "blocks_session_created_idx" ON "blocks" ("session_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "blocks_ip_hash_created_idx" ON "blocks" ("ip_hash", "created_at" DESC);

CREATE TABLE IF NOT EXISTS "block_reports" (
  "id" bigserial PRIMARY KEY NOT NULL,
  "block_idx" bigint NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "session_id" text NOT NULL,
  "ip_hash" text NOT NULL,
  "reason" text
);

CREATE INDEX IF NOT EXISTS "block_reports_block_idx_created_idx" ON "block_reports" ("block_idx", "created_at" DESC);

CREATE TABLE IF NOT EXISTS "app_config" (
  "key" text PRIMARY KEY NOT NULL,
  "value" jsonb NOT NULL
);

-- Ensure sequence is in sync with existing data (no-op if table empty)
SELECT setval('blocks_idx_seq', COALESCE((SELECT MAX(idx) FROM blocks), 1));
