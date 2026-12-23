# 0019. The phone reaches the server through Tailscale

- Status: Accepted
- Date: 2026-12-23

## Context

The G2 app runs on the phone and needs the server at home, also away from the home network. The server has no login of its own and shows private email, so it must not be open to the internet.

## Decision

Use Tailscale, a private network between a person's own devices. The server still listens only on `localhost`, and `tailscale serve` on the host machine gives it an HTTPS address that only those devices can open.

The server also offers the built dashboard at `/` and the built G2 app at `/g2/`. Everything has one address, so no CORS is needed.

## Consequences

- No port is opened on the router, and there is no login system to build.
- Every device in the Tailscale network can read the emails, so no other person's device should be added without access rules.
- `tailscale funnel` must never be used for this server, because it makes an address public.
- The phone must be connected to Tailscale for the glasses to get new emails.
- On Android, the Even app must not be excluded in Tailscale under "App split tunneling". If it is, the page times out in the Even app but still opens in Chrome.
