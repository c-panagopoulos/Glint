# 0022. Fewer emails per screen, and the full text in pages

- Status: Accepted
- Date: 2026-12-24

## Context

The first version of the G2 app showed eight emails as single lines. On the real glasses they were hard to tell apart, and the sender and time were missing. Only the summary could be read.

## Decision

- Show three emails per screen, each with sender, time since it arrived and up to two lines of summary, with a line between them. The selected one is brighter, and an urgent one says "Important" next to the sender. The order stays by importance and then by time. A clock is always in the top left corner.
- An open email starts with the summary. Swiping down shows the full text, one screen at a time.
- The server reads the full text from Gmail when an email is opened, as 0014 planned. It does not store it.
- The app splits the text into lines and pages itself, and sends one page at a time over Bluetooth, instead of sending the whole email and letting the glasses scroll it.

## Consequences

- An open email no longer changes with a swipe: go back to the list first.
- The SDK has no lines. They are very thin text areas with a border, and one screen can have at most eight areas, so three emails is the limit for this design.
- The full text has the same cleaning as the text for the LLM: links, quoted replies and signatures are left out, and it stops at 8,000 characters.
- The glasses move the text of the area that receives the touches on every swipe. That area is therefore an empty one in the top right corner, and it uses one of the eight.
