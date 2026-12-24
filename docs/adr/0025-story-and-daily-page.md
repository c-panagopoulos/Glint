# 0025. A story for visitors and a separate daily page

- Status: Accepted
- Date: 2026-12-24

## Context

One dashboard had two jobs: to show my emails every day, and to explain the project to visitors. It did neither well. The preview of the glasses was also a separate drawing, which could become different from the real app.

## Decision

- `/` is a scrolling story that explains the problem and the solution. It never asks the server for anything.
- `/today` is the daily page: important emails, to-dos, the full text, and "Clear all" with undo.
- The logic of the G2 app is in `glasses/src/app.ts` and does not know where it runs. The glasses and the demo in the story run the same code.
- `InboxApi` has two versions, one that asks our server and one with invented emails in memory. `?demo` or a build with `VITE_DEMO=1` selects the second.
- The pages use Tailwind and Motion, without a component library.

There is no login. The server is reachable only through Tailscale (0019), and visitors get a static build that has no server.

## Consequences

- A change in the G2 app appears in the demo without extra work.
- The font of the demo is different from the font of the glasses. Every line gets its real width, so the layout is the same.
- If the server ever becomes reachable from the internet, it needs a login first.
- An undo is possible until the page is closed.
