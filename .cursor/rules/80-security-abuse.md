# Security and Abuse Prevention

## Cooldown

- 1 block per session per 24 hours (configurable via `app_config` or env).
- Check `session_id` + `created_at` before allowing new block.

## IP Hash Throttle

- Max X blocks per `ip_hash` per day (e.g. 5).
- Hash = SHA-256(IP + salt). Salt from env.

## Input Sanitization

- `content`: trim, length 1..48, strip control chars.
- `color`: allow `#RRGGBB` or palette token (e.g. `peach`, `mint`).
- Reject invalid payloads with `VALIDATION` code.

## Report Endpoint

- Store report in `block_reports`.
- One report per session per block (or allow multiple with rate limit).
- Future: hide block if report count exceeds threshold.

## Turnstile (Optional)

- Feature flag: only verify if `TURNSTILE_SECRET` is set.
- Validate `turnstileToken` server-side before accepting block.
- Return `TURNSTILE` on failure.
