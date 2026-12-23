# 0016. A demo that runs only in the browser

- Status: Accepted
- Date: 2026-12-23

## Context

The dashboard shows private email, so it cannot be shown to visitors. The server already has fake emails, but using them needs PostgreSQL and the LLM.

## Decision

The React dashboard has a demo mode, opened with a switch or with `?demo` in the address. It uses invented emails with ready answers that are part of the client, and never calls the server.

The dashboard also shows a preview of the glasses display, so that visitors understand the goal without owning the glasses.

## Consequences

- The demo can be hosted as a static page, without access to the homelab.
- The demo answers are written by hand. They show the interface, not the quality of the LLM.
- The preview is an approximation. The real font and spacing must be checked in the G2 simulator.
