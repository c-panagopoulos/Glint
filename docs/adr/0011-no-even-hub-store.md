# 0011. Keep the G2 app out of the Even Hub store

- Status: Accepted, changed by [0021](0021-private-build-with-a-key.md)
- Date: 2026-12-21

## Context

A G2 app can be loaded from a development server with a QR code, installed as a private build, or published in the store.

## Decision

Use the QR code during development and a private build for daily use. The app reads one person's email, so there is no reason to publish it.

## Consequences

- No store review is needed.
- A private build is still uploaded to Even's portal, so it must not contain secrets or private addresses.
