# Design

## Context

See proposal.md for the motivation. State of `index.html` that shapes the approach:

- The Plan tab renders the days of the active plan from `db.plan.days`. A day header toggles the day on tap and holds an edit button and a delete button. Exercises inside a day can be dragged by a handle, and holding a handle for 450 ms starts the superset selection.
- The order of `db.plan.days` already drives the suggested next day, the groups in "Progression" and the legend in "Konsistenz". Nothing there reads a position that is stored elsewhere.
- The day colour is derived from the position: `getDayColor` returns palette entry `index % 7`. The palette has 7 colours.
- The day whose workout is running or paused is locked in the Plan tab: no edit, no delete, body greyed out. The workout itself is a snapshot.
- The number of days per plan is not limited. A day is added in one place, the dialog "Trainingstag hinzufügen".
- Data is migrated in `migrateDB`, versioned by `CURRENT_VERSION` (now 3). `loadDB` keeps a raw copy under its own key before a migration runs. The demo data and `importData` run through the same migration.

The interaction was settled in `docs/design-prototype.html` (Plan screen) on 2026-12-11 after a clickable comparison of three variants.

## Goals / Non-Goals

**Goals:**

- Port the reorder interaction from the design prototype to `index.html` without changing how exercises are dragged or selected.
- Make the colour a property of the day, with a migration that changes nothing the user sees.
- Keep the suggested day and the statistics on the existing code paths. They only need tests.

**Non-Goals:**

- Auto-scroll at the list edges while dragging, unless the check with 7 days shows it is needed (see Risks).
- A way to pick a day's colour by hand.
- Any change to the exercise drag or to the day header buttons. Moving "Tag löschen" is LL-94.

## Decisions

### 1. Press and hold on the day header, then drag

A touch on the day header, outside its buttons, starts a timer of 300 ms. When it fires, the day lifts and follows the finger. Movement of more than 8 px before that cancels the timer, so the list scrolls as usual. A release before that is the tap that opens or closes the day.

The gesture is built on touch events, like the existing exercise drag, which is proven on the product owner's iPhone. The design prototype uses pointer events. A consequence: with a mouse a day cannot be moved. The app is built for the iPhone and the specs do not ask for it.

Product owner, 2026-12-11: chose "Halten und ziehen" over a grip in the day header and over a separate sort mode. His model is moving apps on the iPhone, "aber nicht so lange" (2026-12-10). The hold time of 0.3 s is accepted and will be judged on the phone: "passt werde es testen".

The exercise handle keeps its own 450 ms hold. The two gestures have different targets (day header, exercise handle), so they do not compete.

Alternatives considered: a grip in the day header (one more control in a header that is already full) and a sort mode (an extra step before the first move). Both were shown as mockups and not chosen.

### 2. No hint text

The Plan tab gets no instruction line for the interaction.

Product owner, 2026-12-11: "die interaktion muss inuitiv sein. das ist jetzt erfüllt. das macht sie dann einfach zu finden. eine hinweiszeile wäre das anti-pattern dazu." His general line for tvrd: functions should be intuitive enough to need no description.

### 3. Feedback is visual

While a day is held, the list gets a state class that hides all day bodies, a placeholder in the day's colour marks the target, the lifted card is positioned absolutely inside the list, and the other days slide to their new place. After the drop the moved card gets a short mark, only if the order changed. With the system setting for reduced motion the mark stays and only its fade goes: the ring holds for the same time and is then gone.

The list is not re-rendered during the drag. On drop the array `db.plan.days` is reordered, saved, and the Plan tab is rendered again with the same days open as before. The click that follows a drag must not toggle the day.

While a card is lifted, a non-passive `touchmove` listener prevents the page from scrolling under the finger.

Vibration is added through `navigator.vibrate` where it exists. iOS Safari does not implement the Vibration API, so on the target device the visual feedback has to carry the criterion alone. Vibration was the product owner's first idea, explicitly not a criterion (2026-12-10).

### 4. Suggested day and statistics need no new logic

Both read the plan order already. The change adds tests, no code.

Product owner, 2026-12-11, on the case where the last trained day itself is moved: "im plan mode lege ich die reihenfolge fest. falls ich diese ändere wird dies sofot die neue reihenfolgenlogik." The rule "the day after the last trained one" always applies to the current order.

### 5. Reordering stays possible while a workout is paused

The lock on the trained day stays as it is and covers its content only. Its header remains a drag target.

Product owner, 2026-12-11: accepted the proposal. The reasoning behind it: the lock exists because a change to the content would not take effect in the running workout. The order takes effect immediately, so that reason does not apply. The workout is a snapshot and is not touched by a reorder.

### 6. The colour is stored on the day as a pool slot

A day gets a field `color` with the slot number 0 to 6 in the palette. `getDayColor` reads the slot from the day. A day that is not in the active plan keeps today's fallback colour.

Why a slot and not the colour value: the palette values can be tuned at token level later. A stored value would freeze old colours in the data, a slot keeps the day on its palette entry.

A new day gets the lowest free slot of its plan. The spec leaves open which free colour it is. Product owner, 2026-12-11: "eigene farblogik brauchen wir nicht das kann plump sein, es geht nur darum dass farbe und tag zusammengehören". Free means free within the plan, all plans share the one pool (2026-12-11). A plan copy takes over the day objects, so the slots come along without extra code.

Product owner, 2026-12-10, on why the colour belongs to the day: his current hypothesis is that the user then learns intuitively which colour is which training.

### 7. At most 7 days per plan

Product owner, 2026-12-11: "es gibt max 7 tage. eine woche ist ein zyklus. kein 8ter tag oder farbe." And on the full plan: "wenn alle 7 tage befüllt, kann kein neuer hinzugefügt werden." With 7 days and 7 colours a free colour always exists.

While the active plan holds 7 or more days, the "+" button in the Plan tab is hidden. The dialog "Trainingstag hinzufügen" checks the limit again before it saves, so no other path adds an eighth day.

Why the button disappears instead of staying visible: a disabled button or a message like a toast would need an explanation, and the product owner wants functions that need no description (decision 2). Alternatives considered: a disabled "+" and a toast on tap. Both keep a control on screen that does nothing. Product owner, 2026-12-11, on the missing button: "ja so machen wir das. verlangt eben die intuition die ich impliziere durch diese implementierung."

Plans with more than 7 days are not covered by the specs. Product owner, 2026-12-11: "gibts eh nicht". The migration still removes nothing: should such a plan exist, it keeps its days and its colours repeat as they do today.

## Stored data

The shape changes: every day in every plan gains `color` (integer 0 to 6). The key stays `tvrd_db`.

Migration, new block for version 4 in `migrateDB`: for every plan in `db.plans`, every day without `color` gets `index % 7`, its position in the plan at that moment. That is exactly the colour it shows today. `CURRENT_VERSION` goes from 3 to 4. The block is idempotent: a day that already has `color` is left alone.

The existing safety net applies: `loadDB` stores the raw data under `tvrd_db_pre_v4` before migrating. Demo data and imported backups go through the same block.

## Precached assets

None change. Only `index.html` is edited, so `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [Touch behaviour on the iPhone is untested: hold against scroll, the prevented `touchmove`, the text selection callout on a long press] → Manual test on the iPhone before the merge. Playwright runs Chromium only.
- [With 7 collapsed days the last header may sit under the tab bar at 812 px height, and there is no auto-scroll] → Check at 375 x 812 with 7 days. If the last day cannot be reached, scroll the list to its top on lift or add auto-scroll at the edges.
- [A hold on the header competes with its edit and delete buttons] → Touches on buttons never start the timer.
- [An unintended reorder while scrolling] → The 8 px threshold cancels the hold. A drop at the original position changes nothing and shows no mark.
- [The colour mapping after the migration differs from today for someone] → It cannot for plans with up to 7 days. Tests load data in the old shape and compare the colours by position.

## Migration Plan

1. The product owner exports a backup on the iPhone before the merge.
2. Merge to `main` deploys to tvrd.app. On first load the data moves to version 4.
3. Rollback: revert the merge. The older code ignores `color` and derives colours from the position again. Data in version 4 stays readable for it, because it only migrates versions below its own.
