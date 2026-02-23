# API Contract

## Base URL

`https://<worker>/api`

## Response Envelope

All responses must include `{ ok: boolean }`:

- Success: `{ ok: true, ...data }`
- Error: `{ ok: false, code: ErrorCode, message?: string }`

## Error Codes (Union)

- `COOLDOWN` - User hit 24h cooldown
- `VALIDATION` - Invalid payload (length, chars, etc.)
- `RATE_LIMIT` - IP-hash throttle exceeded
- `TURNSTILE` - Turnstile verification failed (optional)
- `NOT_FOUND` - Block not found
- `INTERNAL` - Server error

## Endpoints

### Read

- `GET /blocks/latest?limit=100` - Newest blocks, max 200
- `GET /blocks/before?cursorIdx=12345&limit=100` - Older blocks
- `GET /blocks/after?cursorIdx=12345&limit=100` - Newer blocks (catch-up)
- `GET /blocks/by-idx?idx=12345` - Single block or 404
- `GET /stats` - `{ latestIdx, totalBlocks, cooldownHours }`

### Write

- `POST /blocks` - Body: `{ content, color?, turnstileToken? }`
- `POST /reports` - Body: `{ blockIdx, reason? }`

## Identity

- Session cookie: `gsid=<uuid>`
- If absent, frontend sets via app route or generates client-side.
