import { Hono } from "hono";
import { desc, eq, sql } from "drizzle-orm";
import { blocks as blocksTable } from "../db/schema";
import { dbMiddleware } from "../middleware/db";

const COOLDOWN_HOURS = 24;

export const stats = new Hono<{
  Bindings: { DATABASE_URL: string };
  Variables: { db: ReturnType<typeof import("../db/client").createDb> };
}>()
  .use("*", dbMiddleware)
  .get("/", async (c) => {
    const db = c.get("db");

    const [latestRow] = await db
      .select({ idx: blocksTable.idx })
      .from(blocksTable)
      .where(eq(blocksTable.isDeleted, false))
      .orderBy(desc(blocksTable.idx))
      .limit(1);

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(blocksTable)
      .where(eq(blocksTable.isDeleted, false));

    const latestIdx = latestRow?.idx ?? 0;
    const totalBlocks = countRow?.count ?? 0;

    c.header("Cache-Control", "public, s-maxage=5, stale-while-revalidate=15");
    return c.json({
      ok: true,
      latestIdx,
      totalBlocks,
      cooldownHours: COOLDOWN_HOURS,
    });
  });
