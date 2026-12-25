# 0032. The site works with a keyboard, a screen reader and a large zoom

- Status: Accepted, the pause button was removed by [ADR 0033](0033-hints-only-where-they-help.md)
- Date: 2026-12-25

## Context

The story shows its words while scrolling, over a moving video. An automatic check with axe found no problems, but a check by hand did: a screen reader missed the words that were not on the screen yet, the video could not be stopped, and with a zoom of 200% some words were cut off.

## Decision

- WCAG 2.2, level AA, is the goal for the story and the daily page.
- The scenes that follow the scroll also contain their words as plain text for screen readers. The moving copy is hidden from them.
- A button pauses the video. With reduced motion there is a picture instead of the video.
- When the window is lower than 20em, the story uses the plain sections that were made for reduced motion. The size is in em, so a zoom or a large text size counts too.
- When a button of the demo disappears after a click, the focus moves to the display and is not lost.

## Consequences

- The words of two scenes exist twice in the code and must change together.
- A phone on its side keeps the scenes, with smaller text. This was checked in a browser down to 568 x 320.
- The checks used a browser. Nobody has tested the site with a real screen reader yet.
