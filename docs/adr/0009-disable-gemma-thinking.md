# 0009. Block Gemma's thinking token

- Status: Accepted
- Date: 2026-12-23

## Context

When asked for JSON, Gemma 4 E4B sometimes started "thinking" on its own. It used up the token limit and returned an empty answer. The llama.cpp settings that turn thinking off did not prevent it.

## Decision

Send `logit_bias: { "100": false }`, which forbids the token that opens the thinking channel.

## Consequences

- The same test request went from 241 generated tokens to 45.
- The token id is only valid for Gemma 4, so it is sent only when the model name starts with `gemma-4`.
- An empty or cut-off answer is still detected and reported as an error.
