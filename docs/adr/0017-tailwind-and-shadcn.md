# 0017. Tailwind and shadcn/ui for the dashboard

- Status: Superseded by [0025](0025-story-and-daily-page.md)
- Date: 2026-12-23

## Context

The first dashboard used one plain CSS file. The new design has more states and needs accessible controls, such as a switch and a section that opens and closes. It was made in Claude Design, which produced React components for Tailwind and shadcn/ui.

## Decision

Use Tailwind for styling and shadcn/ui for the basic components. The colours are CSS variables in `client/src/index.css`, and light or dark mode follows the system.

## Consequences

- shadcn/ui components are copied into the project, so they can be changed freely, but updates are manual.
- Radix handles keyboard use and screen reader support for the switch and the collapsible section.
- The client has more dependencies than with plain CSS.
