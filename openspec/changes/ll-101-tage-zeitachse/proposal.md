# Proposal

## Why

LL-101 "Tage: Zeitachse pro Tag" (Epic LL-3 "tvrd"): on the Tage tab the five day cards fill only the upper half of the screen, leaving the rest empty and giving no view of the recent training rhythm. The product owner's statement (2026-12-20): "erstelle designprotypen (klickbar) für tvrd, konkret den screen tage und plan. der platz ist dort viel zu wenig genutz, das design simpel, das kann man optimieren." Adding a 14-day timeline of cells to each day card uses that space and shows when each day was trained in the last two rolling 7-day windows.

## What Changes

- Each day card in the Tage tab shows a row of 14 cells representing the last 14 local calendar days, ending with today on the right, split by a gap into two 7-day windows.
- A weekday header row sits fixed directly above the scrolling list of day cards and aligns with the 14 cells below.
- A cell is filled with the day's colour only when there is a completed training of that exact day in the active plan on that local calendar day, including backlogged trainings.
- Active recovery, paused trainings and trainings of other days or plans do not fill a cell.
- Cells are not individually tappable. Tapping anywhere on a day card opens the day detail as before.
- When the active plan has no training days, the weekday header is hidden.
- Existing behaviour of the Tage tab stays unchanged: relative last-trained label ("heute", "gestern", "vorgestern", "vor n Tagen", "Noch kein Training"), the "Empfohlen" marker, and no volume, trend or duration on the card.
- This reverses the LL-95 decision to remove the week dots from the Tage tab.

### Non-goals

- "Neue Funktionen" (confirmed 2026-12-21).
- "Änderungen an gespeicherten Daten" (confirmed 2026-12-21).
- "Mehr Auswertung auf Tage als die Zellen: Volumen, Trend und Dauer bleiben weg" (confirmed 2026-12-21).
- "Andere Screens" (confirmed 2026-12-21).
- Individually tappable cells on Tage (confirmed 2026-12-21).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `day-overview`: adds the requirement that each day card shows a 14-day timeline of its completed trainings with a fixed weekday header above the list.

## Impact

- `docs/design-prototype.html`: updated with Tage variant A "Zeitachse" plus both approved visual fixes (fixed weekday header outside the scroll area, slightly stronger border contrast on empty cells).
- `index.html`: adds the weekday header element to `#screen-overview` and renders the 14-day cell row inside `renderOverview`.
- Stored data: unchanged (version 5). No migration needed.
- Precached assets: unchanged. `CACHE` in `sw.js` is not bumped.
- Tests: existing 5 tests in `tests/day-overview.spec.js` remain; new tests cover the 9 timeline scenarios.
- Story map and README: checked during build and updated in the same pull request if affected.
- Logging is not touched: the number of taps to log a training stays unchanged.
