# Design

## Context

See `proposal.md` for motivation and scope. On the current codebase (`index.html`):

- `renderFocusHome()` draws Start and takes its day from `getSuggestedDayId()`: the day after the last trained one in the active plan.
- `renderOverview()` draws the Tage tab (`screen-overview`) with day cards and the timeline. `previewDay()` draws the detail of a day (`screen-day-preview`) with its last weights and "Training starten". It is reachable only from the Tage tab.
- `openSession()` draws a past training, reached from the week strip and from "Konsistenz". It needs to keep working. The build checks which markup and styles it shares with the detail of a day before anything is removed.
- `visibilitychange` already redraws Start when the app comes back, because the date may have changed.
- `checkBackupReminder()` shows the reminder only while Start is in view, `hideBackupReminder()` takes it away without counting it as shown.
- `getSuggestedDayId()` also decides which day the Plan tab opens first. That stays the suggested day, not the chosen one.

## Goals / Non-Goals

**Goals:**

- Port the settled variant from `docs/design-prototype.html`.
- One function decides which day Start shows, so name, colour, exercises and "Training starten" cannot disagree.
- Remove the Tage tab and the detail of a day completely, without leftovers in markup, styles and texts.

**Non-Goals:**

- Changing the rule that suggests the next day.
- Changing the finish screen. The product owner raised that question on 2026-12-23, it is not part of this change.

## Decisions

### Product decisions of the product owner

- **Choice on Start, no timeline (2026-12-23):** "wir machen B start wechselt und zeitachse weglassen bitte." Variant A, where a tap on a day opened its detail, is rejected. The reason for the change: "bin nur in tage gegangen um einen anderen tag zu starten und das ist kein guter flow".
- **How long the choice lasts (2026-12-23):** "passt so", to the proposal: until a training is finished, the day is over or the app starts anew. A discarded training keeps the choice. No stored data changes for it.
- **No choice while a training is paused (2026-12-23):** "korrekt es geht eh immer nur eins".
- **Detail of a day removed (2026-12-23):** "ja bitte ganz weg." He was told that the last weights of a day are then no longer visible before the start.
- **Backup reminder and the sheet (2026-12-23):** "passt mach so", to the proposal: the reminder goes away when the sheet opens and comes again the next time Start comes into view.
- **A quick pull closes (2026-12-23):** "ja von mir aus gern", to the proposal: a short but quick pull closes the sheet too, as it does with the training. Decided after the sign-off, the spec was extended for it.
- **Plan with a single day (2026-12-23):** "korrekt mach das so", to the proposal: no arrow.

The acceptance criteria and non-goals were drafted by the agent from his words on 2026-12-23. He answered the five questions and did not comment on the drafts. They are confirmed with the sign-off of this spec: "Spec freigeben" (2026-12-23).

### Technical decisions

- **The choice lives in memory only.** It holds the day, the plan and the calendar date on which it was made. One function returns the chosen day while plan and date still match and the day exists, otherwise the suggested day. So a deleted day and an app start need no code of their own. For an app that stays open over midnight a timer redraws Start. Finishing a training and switching the plan clear it. Alternative: a field in `tvrd_db`. Rejected, it would change stored data for something that is meant to be forgotten.
- **Same sheet as elsewhere.** The sheet uses the existing overlay and its height limit. New is only the pull down, with `touch*` events as in the rest of the app. It closes beyond 90 px, or from 30 px on when the finger was quicker than 0.6 px per millisecond, the speed the training uses. The 30 px keep a tap with a little drift from closing. The list fits without scrolling, so the pull can start anywhere on the sheet.
- **A returning app closes a stale sheet.** If the date changed in the background while the sheet is open, the sheet is redrawn, so "heute" and "gestern" are right.
- **Removed requirements instead of modified ones.** OpenSpec does not drop or rename scenarios through a modified requirement. The requirement of Start whose scenario ruled out a way to all days is therefore replaced by a new one that keeps everything else. The timeline requirement is removed.
- **Purpose of `day-overview`.** It names the Tage tab. A delta cannot change a purpose, so the text is edited in the main spec when the change is archived: "The days of the active plan open from Start. The sheet says when each day was last trained, marks the suggested one and lets the user choose another."

### Stored data

The stored shape does not change. `tvrd_db` stays at version 5 with no migration.

### Precached assets

None change. `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [The arrow is the only hint that the days exist] → The product owner is the one user and chose it. The whole name is the target, not only the arrow.
- [The last weights of a day are no longer visible before the start] → Accepted by the product owner. The training itself opens with them.
- [Pull down on the iPhone may compete with Safari's own gestures] → Tests run in Chromium. The feel is judged on the iPhone.
- [A choice of a day moves the suggestion] → As today: after a training of C the day after C is next, and a skipped day comes back only in the next round. Named as a non-goal.
