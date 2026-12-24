# 0029. A progress line instead of the scrollbar

- Status: Accepted
- Date: 2026-12-24

## Context

Every scene of the story fills the screen, so visitors cannot see how long the page is. A scrollbar shows it, but it does not fit the look of the story, and phones hide it.

## Decision

- The story has a thin line on the right that fills while scrolling. It is made with Motion, which the project already uses, and not with a component library.
- The line appears at the end of the opening, so the first screen shows only the glasses.
- It bends towards the mouse, and a click or a drag on it scrolls the page.
- The scrollbar of the browser is hidden on the story only. The daily page keeps it.

## Consequences

- The wheel, touch and the keyboard scroll as before. During the opening there is nothing to drag, but "Skip to the demo" is always there.
