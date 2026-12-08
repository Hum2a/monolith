# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| `0.1.0` on `master` | Yes |
| Anything else | No |

There are no tagged releases yet. Security fixes land on `master`.

## Reporting a vulnerability

Please report vulnerabilities privately:

1. Open a [GitHub Security Advisory](https://github.com/Hum2a/monolith/security/advisories/new) for [Hum2a/monolith](https://github.com/Hum2a/monolith).
2. If you cannot use advisories, contact [Humza Butt](https://github.com/Hum2a) on GitHub with the details. Do not file a public issue.

Include what you found, how to reproduce it, and the impact you expect. You should hear back within a week. Please give the project time to fix the issue before writing about it in public.

## In scope

- Authentication or session bugs that let someone add blocks as another visitor
- Anything that stores or returns a raw IP address
- Bypassing the 24-hour session cooldown or the daily IP-hash limit in a way the server accepts
- SQL injection, cross-site scripting, or another injection in block content, colour, or report reasons
- Secrets committed to the repo, or secrets leaked in API responses and logs

## Out of scope

- The cooldown and rate limit behaving as documented (one block per session per 24 hours, five blocks per hashed IP per UTC day)
- Missing Cloudflare Turnstile checks. The payload may include `turnstileToken`, and the Worker type lists `TURNSTILE_SECRET`, but the request handler does not verify tokens
- Reports not hiding a block. Reporting only inserts a row
- Denial-of-service by opening many sessions, unless you have a concrete, low-effort bypass of the server limits
- Vulnerabilities in Neon, Cloudflare, Next.js, or another dependency with no Monolith-specific impact. Report those upstream

## Secrets

`DATABASE_URL` and `IP_SALT` stay in `apps/api/.dev.vars` locally and in Worker secrets in production. `apps/web/.env.local` only needs the public API base URL. Never open a pull request that adds a real value for either secret.
