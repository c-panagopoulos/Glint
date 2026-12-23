# 0008. Classify in the background

- Status: Superseded by [0015](0015-check-every-minute.md)
- Date: 2026-12-23

## Context

At first, `GET /api/emails` classified the inbox during the request. With real emails this took minutes, and the proxy in front of the server ended the request with a 504.

## Decision

The server refreshes the inbox every 15 minutes and sends only new emails to the LLM. The API returns the latest result at once.

## Consequences

- The API answers in milliseconds, whatever the speed of the LLM.
- The LLM sees each email once while the server is running.
- A new email can take up to 15 minutes to appear.
- Results are in memory, so a restart classifies everything again. A database will solve this.
