# 0012. A dedicated PostgreSQL on the same machine

- Status: Accepted
- Date: 2026-12-23

## Context

Results are kept in memory, so a restart sends every email to the LLM again. The server needs a database. It will hold private email, while other projects in the same homelab will be public demos that also use PostgreSQL.

## Decision

Run a PostgreSQL server only for this project, on the same machine as the backend, reachable only from `localhost`. The app connects with its own user, which owns only its own database.

Sharing one server with the public demos was rejected, because a problem in a demo could then put private email at risk.

## Consequences

- The database is not reachable from the network.
- There is one more PostgreSQL server to update and back up.
- The connection is set by `DATABASE_URL`, so the database can move to another machine without code changes.
