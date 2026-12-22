# 0003. Run TypeScript directly with Node

- Status: Accepted
- Date: 2026-12-21

## Context

Node 26 can run `.ts` files by removing the types. The usual alternatives are compiling to `dist/` with `tsc`, or running through `tsx`.

## Decision

Node runs the server's source files directly. `tsc --noEmit` only checks the types.

## Consequences

- The server has no build step and no compiled files.
- Node does not check types, so `npm run typecheck` has to run before each commit.
- TypeScript features that generate code, such as `enum`, are not available. `erasableSyntaxOnly` reports them.
