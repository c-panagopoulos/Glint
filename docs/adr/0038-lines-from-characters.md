# 0038. Lines on the glasses are characters

- Status: Accepted
- Date: 2026-12-29

## Context

The selected email had a ">" in front of it, the open tab was in brackets, and loading was three moving dots. It worked, but it looked like a terminal. The SDK has no shapes. It has borders around text and small images, but a border can only change by sending the whole page again, and one page can have at most eight text areas.

## Decision

- Draw with the line characters of the glasses' own font: `┃` in front of every line of the selected row, `━` inside a row of `─` for the open tab and for the loading animation.
- An open email no longer shows why the model chose its priority. The space goes to the summary and the to-do, and the sender and subject have a label.

## Consequences

- Moving the selection or the animation still sends only a few characters over Bluetooth, and no extra area is needed.
- The line characters are 20 pixels wide, so the tabs are placed in steps of 20 pixels.
- The bar of the selected row has small gaps between the lines of text.
- The website draws these characters as shapes, because the font of the browser may not have them.
- The reason is still in the database. It helps to understand a wrong choice of the model.
