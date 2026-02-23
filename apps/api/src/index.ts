import { Hono } from "hono";
import { cors } from "hono/cors";
import { createDb } from "./db/client";
import { blocks as blocksRoute } from "./routes/blocks";
import { stats as statsRoute } from "./routes/stats";
import { reports as reportsRoute } from "./routes/reports";

export interface Env {
  DATABASE_URL: string;
  TURNSTILE_SECRET?: string;
  IP_SALT?: string;
  WEB_ORIGIN?: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const app = new Hono<{ Bindings: Env }>();

    const webOrigin = env.WEB_ORIGIN ?? "http://localhost:3000";

    app.use(
      "*",
      cors({
        origin: webOrigin,
        allowMethods: ["GET", "POST", "OPTIONS"],
        allowHeaders: ["Content-Type", "X-Session-ID"],
        credentials: true,
      })
    );

    app.route("/api/blocks", blocksRoute);
    app.route("/api/stats", statsRoute);
    app.route("/api/reports", reportsRoute);

    return app.fetch(request, env, ctx);
  },
};
