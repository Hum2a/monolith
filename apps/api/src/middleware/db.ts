import { createMiddleware } from "hono/factory";
import { createDb } from "../db/client";

export const dbMiddleware = createMiddleware<{
  Bindings: { DATABASE_URL: string };
  Variables: { db: ReturnType<typeof createDb> };
}>(async (c, next) => {
  const url = c.env.DATABASE_URL;
  if (!url) {
    return c.json({ ok: false, code: "INTERNAL", message: "Database not configured" }, 500);
  }
  c.set("db", createDb(url));
  await next();
});
