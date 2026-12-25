# 0035. On a touch screen the opening plays by itself

- Status: Accepted
- Date: 2026-12-25

## Context

The glasses of the opening followed the scroll over almost two screens. With a mouse wheel that is fine. On a phone it took two normal swipes, and the movement stopped and started with the finger, so it looked slow.

## Decision

- On a touch screen the first swipe starts the opening. It plays to the end in 1.4 seconds without a slow start, and back when the visitor returns to the top.
- The scene is shorter there: 200 instead of 280 percent of the screen height. A finger cannot drag further than that in one swipe.
- Until it has played, scroll snap is `mandatory` with a point at the end of the scene, so no swipe jumps over the opening. A snap does not hold the page while a finger drags it, so new swipes are ignored during these 1.4 seconds (`touch-action: none`). Then the snap is removed and the page scrolls freely. With `proximity` the browser may ignore the point, and sometimes it did. The snap is only set when a finger touches the screen, so a screen reader or a script can still go to any place.
- After the opening the last words stay for another half screen of scrolling, also with a mouse, because the glasses in the word "see" need a moment to be noticed.
- With a mouse nothing else changes.

## Consequences

- The opening has two ways to move, and both must be checked after a change.
