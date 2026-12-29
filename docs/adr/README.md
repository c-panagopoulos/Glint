# Architecture decisions

Each file records one decision: the context, what was decided, and the consequences. Accepted records are not rewritten. When a decision changes, a new record replaces the old one, and the old one is marked as superseded.

## Architecture and server

How the parts fit together, and how the server gets and keeps its data.

| # | Decision | Date |
|---|---|---|
| 0001 | [Backend first, glasses as one of the clients](0001-backend-first.md) | 2026-12-21 |
| 0002 | [Zod schemas as the single source of types](0002-zod-schemas-as-source-of-types.md) | 2026-12-21 |
| 0003 | [Run TypeScript directly with Node](0003-run-typescript-with-node.md) | 2026-12-21 |
| 0006 | [Application code instead of n8n](0006-no-n8n.md) | 2026-12-21 |
| 0007 | [Read-only Gmail access through OAuth](0007-gmail-read-only-oauth.md) | 2026-12-22 |
| 0008 | [Classify in the background](0008-background-classification.md) (superseded by 0015) | 2026-12-23 |
| 0012 | [A dedicated PostgreSQL on the same machine](0012-dedicated-local-postgres.md) | 2026-12-23 |
| 0014 | [Store results, not email bodies](0014-store-results-not-bodies.md) | 2026-12-23 |
| 0015 | [Check for new email every minute](0015-check-every-minute.md) | 2026-12-23 |
| 0019 | [The phone reaches the server through Tailscale](0019-tailscale-for-the-phone.md) | 2026-12-23 |
| 0023 | [Clear the list, and drop emails after five days](0023-clear-the-list.md) | 2026-12-24 |
| 0024 | [A to-do list from the emails](0024-to-do-list.md) | 2026-12-24 |

## Model and safety

How emails are classified, and what protects the model from tricks.

| # | Decision | Date |
|---|---|---|
| 0004 | [Local LLM instead of a cloud API](0004-local-llm.md) | 2026-12-21 |
| 0005 | [Pass the classifier in as a function](0005-classifier-as-a-parameter.md) | 2026-12-21 |
| 0009 | [Block Gemma's thinking token](0009-disable-gemma-thinking.md) | 2026-12-23 |
| 0010 | [Layered defence against prompt injection](0010-prompt-injection-defence.md) | 2026-12-23 |
| 0013 | [A general inbox checker with fixed categories](0013-general-inbox-checker.md) | 2026-12-23 |

## Glasses and notifications

The app for the G2, and how a new email reaches me.

| # | Decision | Date |
|---|---|---|
| 0011 | [Keep the G2 app out of the Even Hub store](0011-no-even-hub-store.md) | 2026-12-21 |
| 0018 | [The G2 app as text only, without React](0018-glasses-app.md) | 2026-12-23 |
| 0020 | [Notifications through ntfy and the phone](0020-notifications-through-ntfy.md) | 2026-12-23 |
| 0021 | [Install the G2 app as a private build, with a key](0021-private-build-with-a-key.md) | 2026-12-23 |
| 0022 | [Fewer emails per screen, and the full text in pages](0022-glasses-pages.md) | 2026-12-24 |
| 0038 | [Lines on the glasses are characters](0038-lines-from-characters.md) | 2026-12-29 |

## Website

The story, the demo and the daily page.

| # | Decision | Date |
|---|---|---|
| 0016 | [A demo that runs only in the browser](0016-demo-in-the-browser.md) | 2026-12-23 |
| 0017 | [Tailwind and shadcn/ui for the dashboard](0017-tailwind-and-shadcn.md) (superseded by 0025) | 2026-12-23 |
| 0025 | [A story for visitors and a separate daily page](0025-story-and-daily-page.md) | 2026-12-24 |
| 0026 | [The name Glint](0026-the-name-glint.md) | 2026-12-24 |
| 0027 | [Direct controls and a guide in the demo](0027-direct-controls-in-the-demo.md) | 2026-12-24 |
| 0028 | [Fast loading and smooth scrolling on phones](0028-fast-loading-and-scrolling.md) | 2026-12-24 |
| 0029 | [A progress line instead of the scrollbar](0029-progress-line-instead-of-scrollbar.md) | 2026-12-24 |
| 0030 | [Colour says who speaks](0030-colour-says-who-speaks.md) | 2026-12-24 |
| 0031 | [A shorter story with an earlier demo](0031-a-shorter-story.md) | 2026-12-25 |
| 0032 | [The site works with a keyboard, a screen reader and a large zoom](0032-accessibility.md) | 2026-12-25 |
| 0033 | [Hints only where they help](0033-hints-only-where-they-help.md) | 2026-12-25 |
| 0034 | [Small text effects, written by hand](0034-small-text-effects.md) | 2026-12-25 |
| 0035 | [On a touch screen the opening plays by itself](0035-the-opening-on-touch-screens.md) | 2026-12-25 |
| 0036 | [The demo is never empty](0036-the-demo-is-never-empty.md) | 2026-12-25 |
| 0037 | [The logo comes from the word "see"](0037-the-logo.md) | 2026-12-25 |
