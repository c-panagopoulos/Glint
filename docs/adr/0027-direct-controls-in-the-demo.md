# 0027. Direct controls and a guide in the demo

- Status: Accepted, "Clear all" was removed by [ADR 0036](0036-the-demo-is-never-empty.md)
- Date: 2026-12-24

## Context

The demo had one button for every gesture of the glasses: swipe, tap, double tap, tap and hold. Visitors do not know these gestures, so they could not tell that a double tap goes back, or that a tap on the top row opens the other list.

## Decision

- The demo has a menu with words: Mail, To do, Clear all, Up, Down and Back. Emails and choices can also be clicked on the display.
- A guide of six steps starts with the demo and points at one thing at a time. Visitors can skip it or see it again.
- `glasses/src/app.ts` has a few functions for this, such as `openRow` and `openTab`. They change the same state as the gestures.
- The suggested to-do has the label "Recommended to-do" everywhere.

## Consequences

- The demo shows what the app does, but not how the gestures feel. A line below the display says that the glasses use swipes and taps.
- The glasses also receive the functions for the demo, although they never call them.
- With the new label, the summary of an email with a to-do has at most three lines on the glasses.
