import { sql } from "drizzle-orm";
import {
  pgTable,
  bigserial,
  bigint,
  text,
  timestamp,
  boolean,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const blocks = pgTable(
  "blocks",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    idx: bigint("idx", { mode: "number" })
      .notNull()
      .default(sql`nextval('blocks_idx_seq')`),
    content: text("content").notNull(),
    color: text("color"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    sessionId: text("session_id").notNull(),
    ipHash: text("ip_hash").notNull(),
    isDeleted: boolean("is_deleted").notNull().default(false),
  },
  (table) => [
    uniqueIndex("blocks_idx_unique").on(table.idx),
    index("blocks_created_at_idx").on(table.createdAt.desc()),
    index("blocks_session_created_idx").on(table.sessionId, table.createdAt.desc()),
    index("blocks_ip_hash_created_idx").on(table.ipHash, table.createdAt.desc()),
  ]
);

export const blockReports = pgTable(
  "block_reports",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    blockIdx: bigint("block_idx", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    sessionId: text("session_id").notNull(),
    ipHash: text("ip_hash").notNull(),
    reason: text("reason"),
  },
  (table) => [
    index("block_reports_block_idx_created_idx").on(table.blockIdx, table.createdAt.desc()),
  ]
);

export const appConfig = pgTable("app_config", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export type BlockRow = typeof blocks.$inferSelect;
export type BlockReportRow = typeof blockReports.$inferSelect;
export type AppConfigRow = typeof appConfig.$inferSelect;
