# Proposal

## Why

LL-104 "Tage: Tagesauswahl auf Start statt eigenem Tab prüfen" (Epic LL-3 "tvrd"): the Tage tab has one real use, starting another day than the suggested one, and it takes the user away from Start for it. The product owner (2026-12-23): "bin nur in tage gegangen um einen anderen tag zu starten und das ist kein guter flow". It is not the usual way, but it happens: "max 1-2 mal pro woche". After two clickable variants he decided (2026-12-23): "wir machen B start wechselt und zeitachse weglassen bitte."

## What Changes

- The name of the day on Start carries an arrow down. A tap on the name opens the sheet "Tag wählen" with all days of the active plan: rail, name, when last trained, "Empfohlen".
- A tap on a day closes the sheet and shows that day on Start. "Training starten" then starts it.
- The choice lasts until a training is finished, the day is over or the app starts anew. After that Start shows the suggested day again.
- The sheet closes without a choice by pulling it down or by a tap beside it.
- There is no arrow while a training is paused and in a plan with a single day.
- **BREAKING** The Tage tab is gone. The tab bar has three tabs: "Start", "Statistik", "Plan".
- **BREAKING** The 14-day timeline from LL-101 "Tage: Zeitachse pro Tag" is gone.
- **BREAKING** The detail of a day with its last weights and "Training starten" is gone. It was reachable only from the Tage tab. Past trainings still open from the week strip and from "Konsistenz".
- The backup reminder goes away when the sheet opens, and comes again the next time Start comes into view.
- Two texts about plans no longer name Tage: "Start und Statistik zeigen nur ihn." and "Start und Statistik zeigen dann ihn."

Taps to start a training: the suggested day takes 1 before and after. Another day takes 3 before (tab, day, "Training starten") and 3 after (name, day, "Training starten"), now without leaving Start.

### Non-goals

- The rule that suggests the next day. A day that was skipped still comes back only in the next round.
- Changes to stored data.
- A timeline or any other analysis in the choice of days.
- Changes to the Plan tab and the Statistik tab.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `day-overview`: the days are a sheet over Start instead of a tab. The timeline is removed. New are opening and closing the sheet, choosing a day and how long the choice lasts.
- `start-screen`: Start shows the chosen or the suggested day. The name of the day leads to the days. While a training is paused it does not.
- `backup-reminder`: the reminder goes away when the sheet with the days opens. Two scenarios no longer use the Tage tab.
- `design-language`: the arrow at the name of the day is a sign that opens a choice, not decoration. Scenarios no longer use the Tage tab and the detail of a day.
- `training-day-duplicate`: one scenario looks at the copy in the sheet instead of the Tage tab.

## Impact

- `docs/design-prototype.html`: updated on this branch with the chosen variant.
- `index.html`: removes `screen-overview`, `screen-day-preview` and the tab, adds the sheet and the choice on Start.
- Stored data: unchanged, `tvrd_db` stays at version 5.
- Precached assets: unchanged, `CACHE` in `sw.js` is not bumped.
- Tests: `day-overview`, `start-screen`, `backup-reminder`, `design-language`, `training-day-duplicate`.
- README and story map: the tab bar with four destinations, the Tage tab with its timeline, the screenshot `docs/overview.png`.
