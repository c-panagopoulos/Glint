# 0014. Store results, not email bodies

- Status: Accepted
- Date: 2026-12-23

## Context

Results must survive a restart. The body of an email is needed only when it is classified and when someone opens the full email. Reading one email from Gmail takes about 0.14 seconds.

Storing the bodies encrypted was considered. The key would be on the same machine as the database, so it would help only if the database or a backup leaked alone.

## Decision

Store the sender, subject, date, category, priority, summary and reason. Do not store the body: fetch it from Gmail when it is needed.

Keep the Google tokens in their git-ignored file, instead of moving them to the database as 0007 expected. Without encryption they would not be safer there.

## Consequences

- A leaked database or backup does not contain full emails. It still contains private information, so backups must be kept private.
- Opening a full email needs a connection to Gmail.
- An encrypted column can be added later if that becomes a problem.
