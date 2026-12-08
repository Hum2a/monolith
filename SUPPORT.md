# Support

Monolith is a small open-source project maintained by [Humza Butt](https://github.com/Hum2a). There is no paid support line.

## Before you ask

1. Read the [README](README.md) and [development guide](docs/development.md).
2. Check [open issues](https://github.com/Hum2a/monolith/issues).
3. Confirm the API process is running and `NEXT_PUBLIC_API_URL` points at it. The web app surfaces a “Cannot reach API” message when the Worker is down.

## Where to ask

| Need | Where |
| --- | --- |
| A bug or a feature idea | [Open an issue](https://github.com/Hum2a/monolith/issues/new/choose) using the template |
| How to run, configure, or deploy it | This file, or a GitHub issue if the docs are wrong |
| A security vulnerability | [SECURITY.md](SECURITY.md). Use a private advisory, not a public issue |

GitHub Discussions are not enabled on this repository.

## What to include

- What you were trying to do (add a block, migrate, deploy the Worker).
- The command you ran and the error text.
- Node and pnpm versions.

Do not paste `DATABASE_URL`, `IP_SALT`, session cookies, or raw IP addresses. Those are secrets or personal data.

## What this project will not help with

Monolith does not host a public tower for you. Running it means bringing your own Neon database and, for production, your own Cloudflare Worker. Questions about your Neon or Cloudflare account billing belong with those providers.
