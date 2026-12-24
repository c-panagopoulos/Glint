# 0029. A progress line instead of the scrollbar

- Status: Accepted
- Date: 2026-12-24

## Context

Every scene of the story fills the screen, so visitors cannot see how long the page is. A scrollbar shows it, but it does not fit the look of the story, and phones hide it.

## Decision

- The story has a thin line on the right that fills while scrolling. It is made with Motion, which the project already uses, and not with a component library.
- The scrollbar of the browser is hidden on the story only. The daily page keeps it.

## Consequences

- The wheel, touch and the keyboard scroll as before, but the page cannot be dragged with the scrollbar. "Skip to the demo" helps those who do not want to scroll.
