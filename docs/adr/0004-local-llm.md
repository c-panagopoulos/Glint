# 0004. Local LLM instead of a cloud API

- Status: Accepted
- Date: 2026-12-21

## Context

Classifying an email means sending its text to a model, and personal email is private.

## Decision

Use Gemma 4 E4B on a self-hosted llama.cpp server, through its OpenAI-compatible API. A cloud API would be faster, but the emails would leave the home network.

## Consequences

- Email text stays on hardware I control, and requests cost nothing.
- The model runs on a CPU, one request at a time, so each email takes several seconds.
- The address and model name are in `.env`, so another OpenAI-compatible server can be used. Gemma-specific settings need a review then (see ADR 0009).
