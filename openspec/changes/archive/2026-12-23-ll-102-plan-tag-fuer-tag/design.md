# Design

## Context

See `proposal.md` for motivation and scope. On the current codebase (`index.html`):

- `renderPlan(expandDayId)` renders all training days of `db.plan.days` as closed accordion cards inside `#plan-days`, followed by `#plan-add-day` and `#plan-advanced` ("Erweitert").
- Day reordering (`initPlanDayDrag`, `liftDay`, `movePlanDay`, `dropPlanDay`) presses and holds a day header (300 ms), collapses all cards, inserts a dashed `.pday-ph` placeholder, and moves cards vertically using `touch*` events.
- Exercise dragging (`beginDrag`, `onExDragMove`, `onExDragEnd`) places the lifted row with `position: fixed` inside `.pday` (which has `backdrop-filter`), moves it with `touch*` events, and uses `document.elementFromPoint`. It currently has no edge auto-scroll, does not ignore hits over `.tabs` or `.fade`, and `renderPlan()` rebuilds `#plan-body` without restoring `scrollTop` (background of LL-18 "Drag-Scroll im Plan-Mode springt").
- `openBackup()` (LL-99) switches to `#screen-plan`, adds `.open` to `#plan-advanced`, and scrolls `.body` to `scrollHeight`.
- `activeSessionIds().dayId` identifies the day of a paused workout.
- `getSuggestedDayId()` returns the next suggested day for the Start screen.
- Existing specs `training-day-order`, `training-day-editing`, `training-day-duplicate`, `plan-exercise-editing`, and `design-language` describe the previous accordion UI, inline `"3×8-10"` notation, dashed reorder gap, and `"+ Tag"` row.

## Goals / Non-Goals

**Goals:**

- Port the settled Plan B "Tag für Tag" UI from `docs/design-prototype.html` into `index.html` without introducing new visual tokens outside the established design layer.
- Keep all Plan tab interactions working reliably on iPhone Safari with `touch*` events (tap, horizontal swipe, 300 ms segment hold reorder, 450 ms exercise grip hold for superset selection, exercise drag).
- Eliminate the root causes of LL-18 ("Drag-Scroll im Plan-Mode springt") in the single-day Plan view while rebuilding `renderPlan`.

**Non-Goals:**

- Changing any other screen, stored data structure, or backup format.
- Adding a dashed gap or day names inside the segment bar.
- Marking LL-18 as Done before the product owner verifies exercise drag on the iPhone.

## Decisions

### Product decisions of the product owner

- **Plan B "Tag für Tag" chosen (2026-12-20):** "bei plan ist es B tag für tag aber das '+' für tag muss wo anders hin eher nach oben". Replaces the vertical accordion so one day uses the screen space cleanly as a table.
- **Criteria and non-goals confirmed (2026-12-23):** "1. ja passt" confirms all 5 acceptance criteria and 3 non-goals ("Neue Funktionen", "Änderungen an gespeicherten Daten", "Andere Screens").
- **Initial and remembered open day (2026-12-23):** "2. ja passt". After app start, open the suggested next day (or the paused workout's day while a workout is paused). Across tab switches, remember the last open day. A newly added or duplicated day opens immediately. After deleting the open day, the day taking its place opens (or the new last day).
- **Superset selection on day change (2026-12-23):** "3. passt auch". Switching days during superset selection ends selection without asking, and segment reordering is disabled while selecting.
- **"+ Tag" placement, segment content, and superset arrow (2026-12-23):** "4. ja passt so". "+ Tag" sits as the last element of the horizontal segment bar (hidden at 7 days). Segments show position number and day colour rail only (day name lives on the card). The arrow in "Superset" sits directly after the word so fixed table columns stay aligned.
- **Sideways segment reordering without a dashed gap (2026-12-23):** "5. ja ist gut" and detail confirmation "1. dein vorschlag passt". Neighbouring segments slide sideways; no dashed gap is shown, so dashed outlines are reserved exclusively for unlogged sets again.
- **Open day stays open after reordering (2026-12-23):** "2. wie dein vorschlag". Reordering segments does not jump the card to the moved day; the previously open day remains visible with its updated position number ("Tag X von Y").
- **Swipe at edges and during superset selection (2026-12-23):** "3. vorschläge passen". Swiping past the first or last day stops with resistance and never wraps around. Card swiping is disabled while superset selection is active; only an intentional segment tap switches days and cancels selection.
- **Empty plan "+ Tag" (2026-12-23):** "4. passt auch". When the plan has 0 days, "+ Tag" stays in the segment bar at the top above "Noch keine Trainingstage."
- **LL-18 checked and included in scope (2026-12-23):** "6. ja bitte mach das". Stabilize exercise drag and scroll offset handling during the Plan rebuild.

### Technical decisions

- **In-memory open day state (`planCurDayId`):** Stored only in memory (not persisted in `tvrd_db`). Initialized lazily on first `renderPlan()` when unset or missing from `db.plan.days`: `activeSessionIds().dayId` if present, else `getSuggestedDayId()`, else `db.plan.days[0].id`. `showAddDayModal` and duplicate actions pass the new day's ID to `renderPlan(newDayId)` to open it immediately. Delete picks `days[Math.min(deletedIdx, days.length - 1)]?.id`.
- **Plan B markup and CSS ported verbatim from `docs/design-prototype.html`:** Structural styles (`.seg`, `.seg-i`, `.seg-add`, `.seg.dragging`, `.seg-i.lift`, `.seg-i.landed`, `.pb`, `.pb-h`, `.pb-n`, `.pb-cols`, `.pb-r`, `.pb-c`, `.ss-box-h.pb-r`, `.pb.from-r`, `.pb.from-l`, `.pb.back`) live after `.pex` and `.ss-box-h` so `.pb-r { gap: 6px }` cleanly overrides the base row gap.
  - `.pb-c` is `36 px` wide so uppercase `"SETS"` (`34.5 px`) fits without shifting.
  - `.pb-r .handle, .pb-r .sel { margin-right: 4px }` prevents a 4 px jump when entering superset selection.
  - `.seg-i` uses `padding-left: calc(7px + var(--rail-w))` so the position number centers in the space right of the rail; `.seg-add` uses symmetric horizontal padding summing to the same value so it matches day segment width while remaining centered.
- **Touch gesture handling in `index.html`:** While `docs/design-prototype.html` uses `pointer*` for desktop and browser preview, `index.html` uses `touch*` events on iPhone:
  - **Segment hold & drag (`initPlanSegDrag`):** 300 ms hold (`DAY_HOLD_MS`) lifts the segment; moving more than 8 px before 300 ms cancels the hold; disabled when `planSel` is active. Drop splices `db.plan.days`, calls `saveDB()`, redraws Plan keeping `planCurDayId` open, refreshes Start/Tage/Stats if needed, and adds `.landed` on the moved segment.
  - **Card swipe:** Horizontal drag lock requires `Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4` before locking to swipe; vertical scroll cancels swipe cleanly (`Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)`). Threshold to switch is `Math.abs(dx) > 60`. Edge swipes resist at `0.15x`. Disabled while `planSel`, `drag`, `gesture`, `segPend`, or `segDrag` are active, and when touching inside `.handle`.
  - **Superset selection auto-scroll (`revealSelActions`):** When entering selection mode, measure `.sel-actions` bottom relative to `planBody.getBoundingClientRect().bottom - 132` (space reserved for `.fade` and `.tabs`) and scroll down only the overflow amount.
- **LL-18 exercise drag stabilization:**
  - Single-day view already removes multi-day accordion collapse jumps.
  - Preserve `scrollTop` of `#plan-body` across `renderPlan()` when redrawing the same `planCurDayId` (including after dropping a dragged exercise or editing an exercise).
  - In `onExDragMove`, clamp hit-testing to rows inside the visible scrollable area above `.fade`/`.tabs` so touches near the floating tab bar cannot leave `elementFromPoint` returning `.tabs` or jump the placeholder unexpectedly.
  - Add smooth edge auto-scroll via `requestAnimationFrame` when dragging near the top or bottom edge of `#plan-body`, clearing the frame cleanly on `onExDragEnd` and `cancel`.
- **`openBackup()` compatibility:** Keep `#plan-advanced` right below `#pb-card` (and omitted only when `days.length === 0`, matching current `index.html`), so LL-99's `openBackup()` continues to unfold `#plan-advanced` and scroll it into view.
- **Tests:** Add `tests/plan-day-view.spec.js` (one test per scenario in `plan-day-view`). Update existing tests in `tests/training-day-order.spec.js`, `tests/training-day-editing.spec.js`, `tests/training-day-duplicate.spec.js`, `tests/plan-exercise-editing.spec.js`, `tests/design-language.spec.js`, and shared helpers for `.pday`, `.seg-i`, and `#plan-add-day` (`"+ Tag"`).

### Stored data

The stored shape does not change. `tvrd_db` stays at version 5 with no migration.

### Precached assets

None change. `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [Sideways segment drag feel on iPhone] → Automated tests run in Chromium at 375x812 with touch, not Safari. Final judgement on hold timing (300 ms) and segment lift feel stays with the product owner's iPhone test after merge.
- [Swipe vs. vertical scroll conflict on tall days] → Strict horizontal lock (`dx > 14 && dx > dy * 1.4`) prevents accidental day swaps during scrolling; tune thresholds after iPhone testing if needed.
- [Erweitert block below fold on 6+ exercise days] → Acceptable since Backup is a rare action and LL-99's reminder scrolls directly to it (`openBackup()`).
- [LL-18 iOS-specific scroll jump] → Code-level root causes (accordion collapse, lost `scrollTop`, missing auto-scroll, tab-bar hit-testing) are addressed, but closing LL-18 requires confirmation on the real iPhone.
- [Test suite churn across 6 existing test files] → Expected because the Plan tab DOM shifts from accordion cards to a single card with a segment bar. Updating selectors keeps 1:1 scenario parity across all 14 specs.
