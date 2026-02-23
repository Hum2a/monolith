import { Hono } from "hono";
import { desc, asc, eq, lt, gt, gte, sql, and } from "drizzle-orm";
import { blocks as blocksTable } from "../db/schema";
import { createBlockSchema } from "@repo/shared";
import { dbMiddleware } from "../middleware/db";
import { getSessionId, getClientIp, hashIp } from "../utils/identity";

const COOLDOWN_HOURS = 24;
const MAX_BLOCKS_PER_IP_PER_DAY = 5;
const MAX_LIMIT = 200;
const DEFAULT_LIMIT = 100;

export const blocks = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    TURNSTILE_SECRET?: string;
    IP_SALT?: string;
  };
  Variables: { db: ReturnType<typeof import("../db/client").createDb> };
}>()
  .use("*", dbMiddleware)
  .get("/latest", async (c) => {
    const limit = Math.min(
      parseInt(c.req.query("limit") ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
      MAX_LIMIT
    );

    const db = c.get("db");
    const rows = await db
      .select({
        idx: blocksTable.idx,
        content: blocksTable.content,
        color: blocksTable.color,
        createdAt: blocksTable.createdAt,
      })
      .from(blocksTable)
      .where(eq(blocksTable.isDeleted, false))
      .orderBy(desc(blocksTable.idx))
      .limit(limit);

    const blocks = rows.map((r) => ({
      idx: r.idx,
      content: r.content,
      color: r.color,
      createdAt: r.createdAt.toISOString(),
    }));

    c.header("Cache-Control", "public, s-maxage=5, stale-while-revalidate=15");
    return c.json({ ok: true, blocks });
  })
  .get("/before", async (c) => {
    const cursorIdx = parseInt(c.req.query("cursorIdx") ?? "0", 10);
    const limit = Math.min(
      parseInt(c.req.query("limit") ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
      MAX_LIMIT
    );

    const db = c.get("db");
    const rows = await db
      .select({
        idx: blocksTable.idx,
        content: blocksTable.content,
        color: blocksTable.color,
        createdAt: blocksTable.createdAt,
      })
      .from(blocksTable)
      .where(and(lt(blocksTable.idx, cursorIdx), eq(blocksTable.isDeleted, false)))
      .orderBy(desc(blocksTable.idx))
      .limit(limit);

    const blocks = rows.map((r) => ({
      idx: r.idx,
      content: r.content,
      color: r.color,
      createdAt: r.createdAt.toISOString(),
    }));

    return c.json({ ok: true, blocks });
  })
  .get("/after", async (c) => {
    const cursorIdx = parseInt(c.req.query("cursorIdx") ?? "0", 10);
    const limit = Math.min(
      parseInt(c.req.query("limit") ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
      MAX_LIMIT
    );

    const db = c.get("db");
    const rows = await db
      .select({
        idx: blocksTable.idx,
        content: blocksTable.content,
        color: blocksTable.color,
        createdAt: blocksTable.createdAt,
      })
      .from(blocksTable)
      .where(and(gt(blocksTable.idx, cursorIdx), eq(blocksTable.isDeleted, false)))
      .orderBy(asc(blocksTable.idx))
      .limit(limit);

    const blocks = rows.map((r) => ({
      idx: r.idx,
      content: r.content,
      color: r.color,
      createdAt: r.createdAt.toISOString(),
    }));

    return c.json({ ok: true, blocks });
  })
  .get("/by-idx", async (c) => {
    const idx = parseInt(c.req.query("idx") ?? "0", 10);
    if (!idx || idx < 1) {
      return c.json({ ok: false, code: "VALIDATION", message: "Invalid idx" }, 400);
    }

    const db = c.get("db");
    const rows = await db
      .select({
        idx: blocksTable.idx,
        content: blocksTable.content,
        color: blocksTable.color,
        createdAt: blocksTable.createdAt,
      })
      .from(blocksTable)
      .where(and(eq(blocksTable.idx, idx), eq(blocksTable.isDeleted, false)))
      .limit(1);

    const b = rows[0];
    if (!b) {
      return c.json({ ok: false, code: "NOT_FOUND" }, 404);
    }

    return c.json({
      ok: true,
      block: {
        idx: b.idx,
        content: b.content,
        color: b.color,
        createdAt: b.createdAt.toISOString(),
      },
    });
  })
  .post("/", async (c) => {
    const db = c.get("db");
    const cookieHeader = c.req.header("Cookie");
    const sessionHeader = c.req.header("X-Session-ID");
    const sessionId = getSessionId(cookieHeader, sessionHeader);
    if (!sessionId) {
      return c.json(
        { ok: false, code: "VALIDATION", message: "Session required" },
        400
      );
    }

    const ip = getClientIp(c.req.raw);
    const salt = c.env.IP_SALT ?? "default-salt-change-in-production";
    const ipHash = await hashIp(ip, salt);

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ ok: false, code: "VALIDATION", message: "Invalid JSON" }, 400);
    }

    const parsed = createBlockSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false, code: "VALIDATION", message: parsed.error.message },
        400
      );
    }

    const { content, color } = parsed.data;

    // Cooldown: 1 block per session per 24h
    const cooldownCutoff = new Date(Date.now() - COOLDOWN_HOURS * 60 * 60 * 1000);
    const recentBySession = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(blocksTable)
      .where(
        and(
          eq(blocksTable.sessionId, sessionId),
          gte(blocksTable.createdAt, cooldownCutoff)
        )
      );

    if ((recentBySession[0]?.count ?? 0) > 0) {
      return c.json({ ok: false, code: "COOLDOWN" }, 429);
    }

    // IP throttle: max N blocks per ip_hash per day
    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const recentByIp = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(blocksTable)
      .where(
        and(
          eq(blocksTable.ipHash, ipHash),
          gte(blocksTable.createdAt, dayStart)
        )
      );

    if ((recentByIp[0]?.count ?? 0) >= MAX_BLOCKS_PER_IP_PER_DAY) {
      return c.json({ ok: false, code: "RATE_LIMIT" }, 429);
    }

    // Use sequence for atomic idx allocation (neon-http doesn't support transactions)
    const inserted = await db
      .insert(blocksTable)
      .values({
        content,
        color: color ?? null,
        sessionId,
        ipHash,
      })
      .returning({
        idx: blocksTable.idx,
        content: blocksTable.content,
        color: blocksTable.color,
        createdAt: blocksTable.createdAt,
      });

    const block = inserted[0];
    if (!block) {
      return c.json({ ok: false, code: "INTERNAL" }, 500);
    }

    return c.json({
      ok: true,
      block: {
        idx: block.idx,
        content: block.content,
        color: block.color,
        createdAt: block.createdAt.toISOString(),
      },
    });
  });
