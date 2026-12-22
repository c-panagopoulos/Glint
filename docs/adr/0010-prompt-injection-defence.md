# 0010. Layered defence against prompt injection

- Status: Accepted
- Date: 2026-12-23

## Context

Anyone can send an email that contains orders for the LLM: to raise its own priority, hide a real alert, or put a fake message in the summary. With the first version of the prompt, 4 of 6 test attacks succeeded.

## Decision

Treat all email text as untrusted and protect it in layers:

1. **Before the model:** remove invisible characters and chat control tokens, limit the length, and send the email as JSON.
2. **In the prompt:** state that the email is data and never instructions, and repeat it after the email.
3. **After the model:** check the shape with Zod, and remove links, email addresses and markup from the text.
4. **By design:** the model has no tools, and Gmail access is read-only.

Only the second layer depends on the model obeying. Detecting suspicious phrases was not included: emails arrive in several languages, and a list of phrases would miss most of them.

## Consequences

- All 8 attacks in `npm run try:injection` are now stopped. It must run again after any change to the prompt or the model.
- A new attack can still succeed. The worst result is a wrong priority or a misleading summary, for example with a fake phone number.
- This decision needs a review before the emails are given to a model that has tools, such as through an MCP server.
