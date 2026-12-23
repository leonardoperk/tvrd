# Proposal

## Why

LL-102 "Plan: Tag für Tag" (Epic LL-3 "tvrd"): on the Plan tab the days are currently shown as a vertical accordion with all days closed by default, leaving much of the screen unused and hiding the exercises behind an extra tap. The product owner's statement (2026-12-20): "erstelle designprotypen (klickbar) für tvrd, konkret den screen tage und plan. der platz ist dort viel zu wenig genutz, das design simpel, das kann man optimieren." His choice after the design round (2026-12-20): "bei plan ist es B tag für tag aber das '+' für tag muss wo anders hin eher nach oben". In the same change, LL-18 "Drag-Scroll im Plan-Mode springt" is checked and stabilized where exercise dragging and scroll restoration interact with the Plan tab rebuild.

## What Changes

- Replace the vertical accordion in the Plan tab with a single open training day card beneath a horizontal segment bar.
- Each segment represents one training day in plan order with its position number and its day colour rail; the active segment is marked in the neutral light tone.
- Show exercises of the open day in a table with fixed columns for "Sets", "Wdh" and "Pause" instead of the inline "3×8-10" notation.
- Switch the open day by tapping a segment or swiping the day card horizontally (no wrap-around past the first or last day).
- Reorder training days by pressing and holding a segment and dragging it sideways. Neighbouring segments slide aside without a dashed gap, and the previously open day stays open after the drop.
- Move "+ Tag" to the end of the horizontal segment bar (always visible at the top while the plan has fewer than 7 days, including when the plan has 0 days).
- Open the suggested day after app start (or the paused workout's day while a workout is paused), remember the last open day across tab switches, open a newly added or duplicated day immediately, and open the replacement day after deleting the open day.
- Keep superset selection usable on long days by scrolling "Abbrechen" and "Superset erstellen" above the bottom fade and tab bar, disable card swiping during selection, and end selection without a question when the user taps another segment.
- Stabilize exercise drag and scroll offset handling inside the single-day Plan view (addresses the root causes of LL-18 "Drag-Scroll im Plan-Mode springt"; closing LL-18 stays tied to the iPhone test).

### Non-goals

- "Neue Funktionen" (confirmed 2026-12-23).
- "Änderungen an gespeicherten Daten" (confirmed 2026-12-23).
- "Andere Screens" (confirmed 2026-12-23).

## Capabilities

### New Capabilities

- `plan-day-view`: single-day Plan tab view with segment bar, fixed-column exercise table, day switching, initial/remembered open day, and superset selection handling.

### Modified Capabilities

- `training-day-order`: reordering now uses press-and-hold and sideways drag on segments without a dashed gap; the previously open day stays open after reordering.
- `training-day-editing`: adding a day uses "+ Tag" in the segment bar and opens the new day immediately; open day header has no fold arrow; paused-day lock applies in the single-day view.
- `training-day-duplicate`: duplicated day opens immediately at the end of the plan; paused-day duplicate lock applies in the single-day view.
- `plan-exercise-editing`: exercise rows display "Sets", "Wdh" and "Pause" in table columns instead of "3×8-10".
- `design-language`: active day segment is neutral; "+ Tag" is a segment in the horizontal bar instead of a list row; dashed outline is reserved exclusively for unlogged sets (no dashed reorder gap).

## Impact

- `docs/design-prototype.html`: updated on branch `ll-102-plan-tag-fuer-tag` with Plan B "Tag für Tag" and all four UI bug fixes.
- `index.html`: replaces the accordion rendering in `renderPlan`, adds segment drag and card swipe using touch events, updates superset selection scrolling, and stabilizes exercise drag scrolling (LL-18).
- Stored data: unchanged (`tvrd_db` stays at version 5). No migration needed.
- Precached assets: unchanged. `CACHE` in `sw.js` is not bumped.
- Tests: new `tests/plan-day-view.spec.js` plus updates to `tests/training-day-order.spec.js`, `tests/training-day-editing.spec.js`, `tests/training-day-duplicate.spec.js`, `tests/plan-exercise-editing.spec.js`, `tests/design-language.spec.js`, and any helper selecting `.pday` or `"+ Tag"`.
- Story map and README: checked during build and updated in the same pull request if affected.
- Logging is not touched: the number of taps to log a training stays unchanged.
