# 0002. Zod schemas as the single source of types

- Status: Accepted
- Date: 2026-12-21

## Context

The server, the dashboard and the G2 app need the same data types. TypeScript types do not exist at runtime, so they cannot check data from Gmail, the LLM, `.env` or a query string.

## Decision

Use npm workspaces, with the shared Zod schemas in `shared`. The types come from the schemas with `z.infer`, and outside data is parsed with a schema before use.

Hand-written types with separate checks were rejected, because the two drift apart.

## Consequences

- A type and its runtime check cannot disagree.
- Wrong data fails where it enters, with a clear message.
- Zod is a dependency of every workspace that checks data.
