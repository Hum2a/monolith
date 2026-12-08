# Contributing to Monolith

Thanks for helping with the tower. Monolith is maintained by [Humza Butt](https://github.com/Hum2a) ([Hum2a/monolith](https://github.com/Hum2a/monolith)).

By participating, you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- Fix a bug or improve the docs. Open an issue first if the change is large.
- Report a problem with the [bug template](https://github.com/Hum2a/monolith/issues/new?template=bug_report.yml).
- Suggest an idea with the [feature template](https://github.com/Hum2a/monolith/issues/new?template=feature_request.yml).

## Development setup

Follow [docs/development.md](docs/development.md). In short:

```bash
corepack enable
pnpm install
cp apps/api/.dev.vars.example apps/api/.dev.vars
cp apps/web/.env.example apps/web/.env.local
# Fill in DATABASE_URL and IP_SALT, then:
pnpm db:migrate
pnpm dev
```

The web app is [http://localhost:3000](http://localhost:3000). The API is [http://localhost:8787](http://localhost:8787).

## Project rules

Human-oriented guides live in [docs/](docs/). The files under [`.cursor/rules/`](.cursor/README.md) are the engineering constraints this repo was built with (validation, no raw IPs, cursor pagination, append-only blocks). Read the rule that matches the area you are changing. Where the code and a rule disagree, follow the code and call out the difference in the pull request. Known differences are listed in [docs/architecture.md](docs/architecture.md).

## Pull requests

1. Branch from `master`.
2. Keep the change focused. Do not mix a drive-by rewrite with a bugfix.
3. Run the checks that apply:

   ```bash
   pnpm typecheck
   pnpm test
   pnpm lint
   ```

4. If you change the HTTP contract, update [docs/api.md](docs/api.md). If you change tables, add a new SQL file under `apps/api/drizzle/` and do not edit `0000_initial.sql`.
5. Do not commit `.env`, `.dev.vars`, connection strings, or salts. `.dev.vars.example` must stay filled with placeholders.
6. Open the pull request against `master` and fill in the template.

## Code style

- TypeScript, strict enough that `pnpm typecheck` passes.
- Two-space indentation, LF line endings (see `.editorconfig`).
- Shared types and Zod schemas belong in `packages/shared`. `apps/web` and `apps/api` must not import each other.
- Client-side checks are for the form. The Worker must validate again with Zod.

## Reports and moderation

A report stores a row in `block_reports`. It does not hide the block. Do not add a path that writes raw IP addresses; keep using `ip_hash`.
