# 0021. Install the G2 app as a private build, with a key

- Status: Accepted
- Date: 2026-12-23
- Changes: [0011](0011-no-even-hub-store.md)

## Context

Opening the G2 app with a QR code each time is not practical. Even offers private builds: a package that only its owner can install, without review and outside the store.

The installed app does not come from this server, so the browser needs permission (CORS) to read `/api`. Allowing every origin would let any website that the owner visits read the emails.

## Decision

- Install the app as a private build, made with `npm run pack:glasses`.
- A page from another origin must send a key. Without a key the server gives no CORS permission, so the browser does not let the page read the answer.
- The key is entered once on the phone and stored by the Even app. It is not in the package.
- The package contains the Tailscale address of the server, because Even requires a list of allowed addresses. 0011 did not allow this. It is accepted because the address opens only from the owner's own devices.

## Consequences

- The dashboard works as before, without a key.
- After a change in the G2 app, a new version must be packed and uploaded. During development the QR code is still faster.
- A program on a device in the Tailscale network can still read the API without a key. The key protects from websites, not from the owner's own devices.
