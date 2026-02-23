# Cloudflare Worker

## Framework

- Use **Hono** for routing.
- Entry: `export default` Worker with typed bindings.

## Bindings

```ts
interface Env {
  DATABASE_URL: string;
  TURNSTILE_SECRET?: string;
  IP_SALT?: string;
}
```

- Never expose secrets in responses or logs.
- Use `env.DATABASE_URL` for Neon.

## CORS

- Add CORS rules for the web origin (configurable via env).
- Allow `GET`, `POST`, `OPTIONS`.
- Credentials: include for cookie-based session.

## Cache Headers

- `/stats` and `/blocks/latest`: `Cache-Control: public, s-maxage=5, stale-while-revalidate=15`
- Other read endpoints: short TTL or no-cache as appropriate.
