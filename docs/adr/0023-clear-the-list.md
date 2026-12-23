# 0023. Clear the list, and drop emails after five days

- Status: Accepted
- Date: 2026-12-24

## Context

Emails that were already handled stayed on the glasses and the dashboard until they were two days old. Two days is also short: an email that arrives on Friday is gone on Monday. The app may not change Gmail, because it has read-only access (0007).

## Decision

- Tap and hold on the glasses opens a menu with "Clear all". It hides the emails that the glasses show, also from the dashboard. The unimportant ones, which only the dashboard shows, stay there. Gmail is not touched. It asks first, with "Cancel" already selected.
- The app sends the ids of these emails, instead of a plain "clear everything". An email that arrives in the meantime stays.
- The database marks the emails as cleared and keeps the rows, so the LLM does not classify them again.
- Emails leave the list by themselves after five days. The limit goes from 20 to 100 emails, so that busy days do not push out older ones earlier.
- On the glasses a tap opens an email but no longer closes it. Going back needs a double tap.

## Consequences

- This is the first request that changes something. Another website must not be able to send it, so the server gives permission (CORS) only to pages that send the key.
- There is no undo in the app. The emails are still in Gmail.
- An important email that nobody handled also leaves the list after five days.
