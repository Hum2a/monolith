# Changelog

All notable changes to Monolith are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Package versions in this repo are `0.1.0`. There are no git release tags yet; the notes below are reconstructed from the commit history.

## [Unreleased]

### Added

- MIT licence, community health files, issue and pull request templates, and contributor documentation.

## [0.1.0] - 2026-02-23

### Added

- Initial monorepo: Next.js web app (`apps/web`), Cloudflare Worker API on Hono (`apps/api`), and shared Zod schemas (`packages/shared`).
- Neon Postgres schema for blocks, reports, and app config, with the first Drizzle migration.
- Append-only blocks with a sequential index, cursor pagination, tower stats, permalinks at `/b/[idx]`, and a report endpoint.
- Browser session cookie `gsid`, a 24-hour cooldown per session, and a daily limit keyed by a salted hash of the client IP.
- Block-fall animation, then a Matter.js tower with 3D block rendering.

### Changed

- Renamed the project from Global Stack to Monolith.
- Clearer messages when the web app cannot reach the API or the response is not JSON.
- After a block is added, the tower and stats queries refresh.

[Unreleased]: https://github.com/Hum2a/monolith/commits/master
[0.1.0]: https://github.com/Hum2a/monolith/commit/3a0ae2c
