# 0024. A to-do list from the emails

- Status: Accepted
- Date: 2026-12-24

## Context

An important email often asks for something, and it leaves the list after five days (0023). Apps for the G2 are isolated from each other, and the SDK has no way to write to the built-in Even Notes.

## Decision

- For every important email the LLM also writes a short task, or nothing when there is nothing to do.
- An open email shows the task in a frame. A tap adds it to a to-do list in our own database. Nothing is added without that tap.
- The first screen of the G2 app has two tabs, "Mail" and "To do". Swiping up from the first row selects the tabs and a tap switches.
- The app sends only the id of the email. The server copies the text from its own database.

Google Tasks and Notion were not chosen, because they need more permissions and send information from the emails to another service.

## Consequences

- A to-do stays until it is marked as done, also when its email has left the list.
- A malicious email could still influence the suggested text. The text is cleaned like the summary, with no links or email addresses, and the user reads it before adding it.
- There is one to-do per email, and it cannot be edited.
- Emails that were classified before this change have no suggestion.
- The dashboard does not show the list yet.
