# 0007. Read-only Gmail access through OAuth

- Status: Accepted
- Date: 2026-12-22

## Context

The server needs to read the inbox without a person signing in each time. The options were OAuth, or IMAP with an app password.

## Decision

Use OAuth with only the `gmail.readonly` scope. An app password does not expire, but it gives full access to the mailbox.

## Consequences

- The app cannot send, change or delete email, even if something goes wrong.
- While the Google app is in "Testing", sign-in expires after 7 days. Publishing it should remove the limit, and needs a public home page and privacy policy.
- The tokens are secrets. They are kept in a git-ignored file until there is a database.
