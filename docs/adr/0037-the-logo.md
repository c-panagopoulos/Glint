# 0037. The logo comes from the word "see"

- Status: Accepted
- Date: 2026-12-25

## Context

Glint had no logo, and its browser icon was an envelope. The opening of the story ends with "the way I see it.", and the two round letters of "see" look like the lenses of glasses.

## Decision

- The logo is two letters "e" with a bridge between them. The left one is mirrored, so both closed sides meet the bridge and the glasses are symmetrical.
- `icon.svg` is a simpler and thicker drawing for browser tabs, because the thin lines disappear at 16 pixels. `apple-touch-icon.png` is the thin one with a glow, for the home screen of a phone.
- In the story, the word "see" turns into the logo: the first "e" turns around, the bridge draws itself, and the glasses light up. It starts after the words have appeared, so they are read first.
- With reduced motion the title is normal text.

## Consequences

- The bridge in the story is measured on the letters of Commissioner. With another font it must be measured again.
