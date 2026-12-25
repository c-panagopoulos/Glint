# 0033. Hints only where they help

- Status: Accepted. The sentence about the app moved to the next scene later that day, so the first screen has only the title and the hints.
- Date: 2026-12-25

## Context

On the first screen, what the app is and how to continue were two lines next to each other, so they looked like one text. "Skip to the demo" was on every screen, also after the demo.

## Decision

- The sentence about the app is directly below the glasses. "Scroll to put on my glasses" is at the bottom of the screen.
- Both hints are text without a box. "Scroll to put on my glasses" is larger and white, and "Skip to the demo" is small and grey, because the story is what visitors should choose first. The first has two arrows on each side, and light passes over them four times. A click on it scrolls through the opening, and any input of the visitor stops that.
- Under the mouse, a thin frame draws itself around "Skip to the demo". A click fades the page out and in again just above the demo, and only the last part scrolls. Scrolling all the way played every scene between.
- "Skip to the demo" is only on the first screen and disappears when the glasses are on. This changes a part of ADR 0029.
- The button that pauses the video is removed, because it took attention on every screen. This changes a part of ADR 0032.

## Consequences

- After the opening, the progress line is the way to jump to another part.
- The video can only be stopped with the reduced motion setting of the device. WCAG 2.2.2 asks for a control on the page, so the site does not meet level A or AA in full.
