# 0020. Notifications through ntfy and the phone

- Status: Accepted
- Date: 2026-12-23

## Context

Someone has to open the dashboard or the G2 app to see a new important email. A G2 app can send notifications itself, but only while it is running, and only as a build uploaded to Even's portal.

The glasses already show notifications from the phone's own apps.

## Decision

The server sends notifications to a self-hosted ntfy server. The ntfy app shows them on the phone, and the Even app passes them on to the glasses.

- **Urgent:** every high priority email.
- **Normal:** deliveries, products that are back in stock, and coupons.
- **None:** everything else, including normal bills.

Silent notifications were tried for the second group, but the Even app did not show them on the glasses.

The database remembers which notifications still have to be sent. They are tried again at the next check, and skipped after a day.

## Consequences

- Notifications work when neither the dashboard nor the G2 app is open.
- The summary and sender do not pass through an outside notification service.
- The phone must be connected to Tailscale to receive them away from home.
- If the server stops exactly between sending and saving, one notification can arrive twice.
- Without the ntfy settings in `.env`, the app works the same but sends nothing.
