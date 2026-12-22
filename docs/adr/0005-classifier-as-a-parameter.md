# 0005. Pass the classifier in as a function

- Status: Accepted
- Date: 2026-12-21

## Context

The LLM is slow and not always reachable, but the rest of the server must be easy to develop and test.

## Decision

`classifyInbox` receives any function of type `Classifier`. It does not know whether it is a keyword-based fake or the LLM.

## Consequences

- Moving from the fake to the LLM needed no change in `inbox.ts`.
- Tests can use a fast fake with a known answer.
