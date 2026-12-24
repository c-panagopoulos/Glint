# 0026. The name Glint

- Status: Accepted
- Date: 2026-12-24

## Context

The project was called GmailReader. The name described only the first step, reading Gmail, and not the idea: a few important emails that appear on glasses. It also used the name of a Google product.

## Decision

- The name is Glint: a small flash of light on glass.
- Everything that people see uses it: the website, the app on the glasses and the phone, and the repository.
- Internal names stay as they are: the folder, the npm packages, the systemd service, the database and the `package_id` of the G2 app.

## Consequences

- The installed app gets an update and keeps its key, because its `package_id` is the same.
- The code and the older decisions still contain the first name.
