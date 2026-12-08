# HTTP API

Base path: `/api` on the Worker. Locally that is `http://localhost:8787/api`. The web app reads the base from `NEXT_PUBLIC_API_URL`.

Every JSON body includes `ok`. Success is `{ "ok": true, ... }`. Failure is:

```json
{ "ok": false, "code": "VALIDATION", "message": "optional detail" }
```

| Code | HTTP | When |
| --- | --- | --- |
| `VALIDATION` | 400 | Missing session, bad JSON, bad query, or a body the Zod schema rejects |
| `NOT_FOUND` | 404 | `by-idx` does not match a visible block |
| `COOLDOWN` | 429 | This session already added a block in the last 24 hours |
| `RATE_LIMIT` | 429 | This IP hash already added 5 blocks since 00:00 UTC |
| `INTERNAL` | 500 | Insert returned no row, or the web client could not parse a response |
| `TURNSTILE` | — | Reserved on the shared error type. The Worker does not return it today |

`message` is not guaranteed. The cooldown and rate-limit responses omit it; the web modal supplies its own copy.

## Identity

Write requests need a session id, from either header:

```http
X-Session-ID: <uuid>
```

or a `gsid` cookie. The Next.js app creates the id at `GET /api/session` on the web origin (not on the Worker) and sends `X-Session-ID`.

CORS allows one origin, `WEB_ORIGIN`, with credentials, methods `GET`, `POST`, and `OPTIONS`, and headers `Content-Type` and `X-Session-ID`.

## Reads

Deleted blocks (`is_deleted = true`) are omitted. `limit` defaults to 100 and cannot exceed 200. A non-numeric `limit` is treated as the default.

### `GET /api/stats`

```json
{ "ok": true, "latestIdx": 12, "totalBlocks": 12, "cooldownHours": 24 }
```

`latestIdx` is `0` when the tower is empty. Cache-Control: `public, s-maxage=5, stale-while-revalidate=15`.

### `GET /api/blocks/latest?limit=100`

Newest visible blocks, highest `idx` first.

```json
{
  "ok": true,
  "blocks": [
    {
      "idx": 12,
      "content": "hello",
      "color": "mint",
      "createdAt": "2026-02-23T19:00:00.000Z"
    }
  ]
}
```

`color` is a string or `null`. Same cache header as stats.

### `GET /api/blocks/before?cursorIdx=12&limit=100`

Visible blocks with `idx` lower than `cursorIdx`, highest first.

### `GET /api/blocks/after?cursorIdx=12&limit=100`

Visible blocks with `idx` higher than `cursorIdx`, lowest first. Useful for catching up. The current home page does not call it.

### `GET /api/blocks/by-idx?idx=12`

One block, or `404` with `{ "ok": false, "code": "NOT_FOUND" }`. `idx` below 1 is `VALIDATION`.

## Writes

### `POST /api/blocks`

```json
{ "content": "hello", "color": "mint" }
```

| Field | Rules |
| --- | --- |
| `content` | String. Control characters stripped, then trimmed. Length 1–48. |
| `color` | Optional. `#` plus six hex digits, or `peach`, `mint`, `sky`, `lavender`, `coral`, `sage`, `cream`, `slate`. |
| `turnstileToken` | Optional string. Accepted by the schema and ignored. |

Success is `{ "ok": true, "block": { "idx", "content", "color", "createdAt" } }`.

### `POST /api/reports`

```json
{ "blockIdx": 12, "reason": "spam" }
```

`blockIdx` is a positive integer. `reason` is optional and at most 200 characters. Success is `{ "ok": true }`. The handler does not check that the block exists, and it does not dedupe reports.

## What is not in the API

- No update or delete route. Operators would change `is_deleted` in the database.
- No auth beyond the anonymous session id.
- No pagination by offset.
