# 0013. A general inbox checker with fixed categories

- Status: Accepted
- Date: 2026-12-23

## Context

The first rules were written around job hunting. The app is more useful as a general checker: it should point out an expiring API key, a security problem or a failed payment, and stay quiet about ads, unless a requested product is back in stock or there is a coupon code.

## Decision

The LLM gives each email a category (what it is about) as well as a priority (how urgent it is). There are eight categories: security, expiring, payment, action, delivery, restock, coupon and other. When two fit, the first one in that order wins.

What code can decide is not left to the model:

- "coupon" is accepted only when the email has words that announce a code.
- The language of the summary is detected from the letters of the email.

HTML-only emails are converted to text, and the area around a coupon code is kept even when the rest of a long email is cut.

## Consequences

- Notifications can later be chosen by category, not only by priority.
- The list is short on purpose, because a small model confuses categories that are close to each other.
- A coupon code that exists only inside an image is not found.
- Emails that are already classified keep their old result when the rules change.
