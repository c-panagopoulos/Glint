# 0015. Check for new email every minute

- Status: Accepted
- Date: 2026-12-23
- Replaces: [0008](0008-background-classification.md)

## Context

Checking every 15 minutes was too slow for security alerts. Each check also downloaded every email in the list again, and one email that failed discarded the results of the whole check.

## Decision

Keep the work in the background, as in 0008, but check every minute. Each check asks Gmail only for the list of ids, and downloads and classifies the ones that are not in the database. Each result is saved as soon as it is ready. An email that fails is tried again after 15 minutes.

Push notifications from Google (Pub/Sub) were not chosen, because they need more setup and save less than a minute.

## Consequences

- A new email appears about a minute after it arrives, plus the time the LLM needs.
- A check without new emails does not use the LLM.
- One bad email does not affect the others.
- After a short LLM outage, the emails that failed wait up to 15 minutes.
