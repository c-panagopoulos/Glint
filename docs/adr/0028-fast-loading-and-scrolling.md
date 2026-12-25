# 0028. Fast loading and smooth scrolling on phones

- Status: Accepted
- Date: 2026-12-24

## Context

On a phone the story loaded slowly, and the scene with many emails lost almost half of its frames. The server sent 569 KB of JavaScript without compression, with the code of both pages and the demo in one file. In the scene, the browser painted 44 texts and their shadows again in every frame.

## Decision

- The server compresses the built files with the `compression` package. The API is not compressed.
- Files in `/assets` have a hash in their name, so browsers keep them for a year.
- The story, the daily page and the demo are separate files, and each loads when it is needed.
- While scrolling, large scenes animate only `transform` and `opacity`. Blur is only for short texts, and never on touch screens.
- The background is as high as the large screen of a phone (`lvh`). Before, it changed its size when the browser hid its bar, so the lenses were drawn again and moved away from the title during the first scroll.
- The scroll goes through a spring on phones too, as on a computer.
- The glasses of the opening are a dark canvas with holes in front of the video, and not a CSS mask on the video.
- A small screen shows fewer emails in the flood.

## Consequences

- In a test with a slow network and processor, the title appeared after 1.0 instead of 2.1 seconds, and the scene had 211 instead of 122 frames.
- The opening is the only part with a canvas. The green words still use a mask, so the shape of the glasses is drawn in two ways in `client/src/lib/lenses.ts`.
- These numbers come from a browser that imitates a phone, not from a real one.
- The first visit still downloads a video of 1.8 MB, but the text does not wait for it.
