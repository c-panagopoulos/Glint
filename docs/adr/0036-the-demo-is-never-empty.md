# 0036. The demo is never empty

- Status: Accepted
- Date: 2026-12-25

## Context

The demo had every action of the glasses, also "Clear all". A visitor who tried it saw an empty display and had to start the guide again. In the guide, "Skip" had the same underline as the main button, so both looked equally important.

## Decision

- The demo on the website has no "Clear all". The app on the glasses and the daily page still have it.
- In the guide only the main button has a line. "Skip" is grey text.
- When another view opens in the demo, it slides in from its side in 0.35 seconds, and the line below the tabs moves with it. The real glasses do not animate: this only helps visitors to see what changed.

## Consequences

- The demo is the same app, but shows one action less.
