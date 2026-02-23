# Frontend (Next.js)

## App Router

- Use Next.js App Router (`app/` directory).
- Routes: `/`, `/add`, `/b/[idx]`.

## Data Fetching

- Use **TanStack Query** (React Query) for all API calls.
- Enable caching and stale-while-revalidate.

## Client Components

- Use client components only where needed (interactivity, hooks).
- Prefer server components for static content.

## Accessibility

- Buttons must have labels (aria-label or visible text).
- Keyboard focus must be logical.
- Form inputs must have associated labels.

## Add Block Form

- Character counter (e.g. "12/48").
- Disabled submit when invalid or submitting.
- Clear success/error feedback.
