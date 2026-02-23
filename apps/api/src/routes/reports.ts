import { Hono } from "hono";
import { blockReports } from "../db/schema";
import { reportBlockSchema } from "@repo/shared";
import { dbMiddleware } from "../middleware/db";
import { getSessionId, getClientIp, hashIp } from "../utils/identity";

export const reports = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    IP_SALT?: string;
  };
  Variables: { db: ReturnType<typeof import("../db/client").createDb> };
}>()
  .use("*", dbMiddleware)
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

    const parsed = reportBlockSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { ok: false, code: "VALIDATION", message: parsed.error.message },
        400
      );
    }

    const { blockIdx, reason } = parsed.data;

    await db.insert(blockReports).values({
      blockIdx,
      sessionId,
      ipHash,
      reason: reason ?? null,
    });

    return c.json({ ok: true });
  });
