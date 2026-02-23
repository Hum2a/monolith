# Testing

## Framework

- Use **Vitest** for unit tests.
- Add `pnpm test` script at root and in packages.

## Test Coverage (Minimal MVP)

1. **Content validation/sanitization**
   - Test `sanitizeContent()`: trim, length, control chars.
   - Test valid/invalid `color` values.

2. **Cooldown logic**
   - Test: user with block in last 24h → rejected.
   - Test: user with block older than 24h → allowed.

## Location

- Tests in `*.test.ts` or `__tests__/` alongside source.
- Shared package: `packages/shared/src/schemas.test.ts`.
- API: `apps/api/src/validation.test.ts` or similar.
