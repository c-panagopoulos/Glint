# 0034. Small text effects, written by hand

- Status: Accepted
- Date: 2026-12-25

## Context

The scenes that follow the scroll had much more life than the plain ones, where the text only faded in. [Fancy Components](https://www.fancycomponents.dev) (MIT) has text effects that fit, but its files have many options that this site does not need.

## Decision

- Three ideas come from that library, written again in a small form, without its code and without a new package.
- The words of the plain headings rise from behind a line, one after the other.
- The underline of the links in the story draws itself again under the mouse.
- In "How I built it", letters become heavier near the mouse. The words keep their width, so the lines do not move.
- With reduced motion the text is simply there.

## Consequences

- The README names the library as the source of the ideas.
- Effects that say nothing about the app, such as gravity or image trails, stay out.
