# Proposal

## Why

LL-106 "Ende-Screen nach dem Training entfernen" removes a tap after saving. The only action on the summary takes the user back to Start.

## What Changes

- Keep the confirmation. Return directly to Start after saving a current or backdated training.
- Remove the summary and its navigation. No replacement message or record announcement.
- Taps from the workout to Start drop from three to two. Logging a set takes the same number of taps.

### Non-goals

No changes to discarding, session data, record calculation, day selection, backups or background styling.

## Capabilities

### Modified Capabilities

- workout-finish: confirm, save and return to Start.
- design-language: retire checks specific to the removed screen.
- backup-reminder: remove the extra tap in two scenarios.

## Impact

App, Playwright helpers and tests, README and both story map sources plus their image. No migration.
