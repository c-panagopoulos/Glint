# 0018. The G2 app as text only, without React

- Status: Accepted
- Date: 2026-12-23

## Context

An app for Even Realities G2 is a web page that runs inside the Even app on the phone. The page does not appear on the glasses: it sends them text areas over Bluetooth, through the official SDK. The display is 576×288, in shades of green.

It was not certain that the glasses could show Greek, so this was tested first in the official simulator. All Greek letters and accents appeared correctly.

## Decision

- Write a separate small app in `glasses/`, with TypeScript and without React, because there is almost no page to draw.
- `screen.ts` turns emails into text and knows nothing about the SDK. `display.ts` sends the text and only the areas that changed.
- Measure text with `@evenrealities/pretext`, which has the sizes of the real font, instead of guessing how many letters fit.
- Swipe to choose, tap to open or close, double tap to go back or leave.

Code that the dashboard also needs, such as labels and demo emails, is in `shared/`.

## Consequences

- Moving the selection sends only a few characters.
- What appears on the glasses can be tested without glasses or a simulator.
- The simulator is not exactly like the glasses, so the app must still be tried on the real ones.
- The phone needs a safe way to reach the server at home. That is a separate decision.
