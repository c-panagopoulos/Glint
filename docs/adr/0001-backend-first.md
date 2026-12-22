# 0001. Backend first, glasses as one of the clients

- Status: Accepted
- Date: 2026-12-21

## Context

The idea started as an app for the Even Realities G2 glasses. Few people own them, and no app code runs on the glasses: a G2 app is a web page inside the phone app, which the phone can suspend at any time.

## Decision

The server reads, classifies and serves the emails. The web dashboard and the G2 app only display the result.

## Consequences

- The project is useful and easy to demo without the glasses.
- The LLM and the Gmail tokens are never exposed to the phone.
- The phone needs a secure connection to the server.
