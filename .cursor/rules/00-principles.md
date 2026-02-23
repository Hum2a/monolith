# Core Principles

## TypeScript Everywhere

- All source code must be TypeScript (`.ts`, `.tsx`).
- Strict mode enabled. No `any` without explicit justification.
- Shared types live in `packages/shared`.

## Server-Authoritative Validation

- All API inputs must be validated server-side with Zod (or equivalent).
- Client-side validation is UX only; never trust client payloads.
- Sanitize and trim before persistence.

## No Raw IP Storage

- Never store raw IP addresses.
- Use `ip_hash` (e.g. SHA-256 of IP + salt) for rate limiting and abuse tracking.
- Salt must come from env; never commit.

## Cursor-Based Pagination Only

- No offset pagination (`OFFSET`/`LIMIT`).
- Use `idx` (block index) as cursor for `before`/`after` queries.
- Prevents inconsistent pages under concurrent writes.

## Append-Only Blocks

- Blocks are immutable after creation.
- Never update `content` of existing blocks.
- Soft delete via `is_deleted` for moderation only.
- `idx` is sequential and assigned in a transaction.
