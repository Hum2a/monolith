# Naming Conventions

## Filenames

- Use **kebab-case**: `add-block-modal.tsx`, `block-service.ts`.

## React Components

- Use **PascalCase**: `AddBlockModal`, `TowerList`.

## Functions and Variables

- Use **camelCase**: `getLatestBlocks`, `cursorIdx`.

## Database Columns

- Use **snake_case**: `created_at`, `session_id`, `ip_hash`.

## API Routes

- Use **kebab-case** in paths: `/blocks/latest`, `/blocks/by-idx`.
- Route handlers: `get-blocks-latest.ts`, `post-blocks.ts`.

## Zod Schemas

- Schema names: `XSchema` (e.g. `BlockSchema`, `CreateBlockSchema`).
- Inferred types: `X` (e.g. `Block`, `CreateBlock`).
