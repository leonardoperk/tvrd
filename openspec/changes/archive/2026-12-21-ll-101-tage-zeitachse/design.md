# Design

## Context

See `proposal.md` for motivation and scope. On the current codebase (`index.html`):

- `#screen-overview` renders a `.top` header and a scrolling `.body` containing `#day-list`.
- `renderOverview()` reads `db.plan.days`, `getLastSession(day.id)`, `relDay(last.date)`, `getSuggestedDayId()` (or `db.draftWorkout.workoutState.dayId` when paused), and `getDayColor(day.id)`.
- Calendar day matching already uses local midnight timestamps via `startOfDay(ts)` and `calendarDaysAgo(ts)` (DST-safe via `Math.round`).
- `planHistory()` filters `db.history` to entries belonging to the active plan (`!h.dayId || h.planId === db.activePlanId`), and `renderWeekStrip()` and `konsWeeks()` both distinguish active-plan trainings (`h.dayId && h.planId === db.activePlanId`) from other plans and active recovery (`!h.dayId`).
- A paused workout lives only in `db.draftWorkout`, never in `db.history`, so it naturally does not appear as a completed training.
- Backlogged trainings are saved in `db.history` with `dayId`, `planId`, and `date` set to the selected past day.

## Goals / Non-Goals

**Goals:**

- Reuse the existing `.cell`, `.cell.e`, `.dr` tokens and local-day helpers so the Tage timeline stays visually and semantically identical to the week strip on Start and the grid in Konsistenz.
- Keep the weekday header aligned with the 14 cells at 375 px width and fixed above the scroll container when 6–7 days scroll.

**Non-Goals:**

- Changing `getLastSession` or any other screen.
- Making cells interactive targets or adding legends/volume/trend/duration to the Tage tab.

## Decisions

### Product decisions of the product owner

- **Timeline variant A "Zeitachse" chosen (2026-12-20):** "bei tage ist es definitiv option A". Reverses LL-95's removal of the week dots on Tage because space was underused ("der platz ist dort viel zu wenig genutz"). Confirmed on 2026-12-21 as acceptable without further framing ("glaube das gibts nicht mehr, passt so").
- **Criteria and non-goals confirmed (2026-12-21):** confirmed as drafted in LL-101 ("korrekt").
- **Filled cell rule confirmed (2026-12-21):** filled only for a completed training of that exact day in the active plan on that local calendar day (including backlogged trainings). Active recovery, paused trainings, and other plans do not fill a cell ("ja passt").
- **Cells are not individually tappable (2026-12-21):** at ~17 px wide they are too small to tap reliably on the iPhone; tapping anywhere on the card opens the day detail ("passt ebenfalls").
- **Two visual fixes approved for the prototype (2026-12-21):** "wenn nötig bitte beides fixes": fixed weekday header outside `.body` directly under `.top`, and slightly higher border contrast on empty cells.

### Technical decisions

- **Fixed weekday header outside `.body`:** `#days-tl-head` sits between `.top` and `#day-list` inside `#screen-overview`, with `flex-shrink: 0` and horizontal padding matching card border + card padding (`16 + 1 + 20 = 37 px`). Alternative: `position: sticky` inside `.body` with a translucent backdrop (as in the throwaway comparison prototype). Rejected because scrolled cards visibly bled through and clipped hard under the weekday labels.
- **Exact grid symmetry:** both `.tl-head` and `.tl-cells` use `grid-template-columns: repeat(7, 1fr) 3px repeat(7, 1fr); gap: 4px;`. The 3 px middle column creates the visual split between the two rolling 7-day windows, matching Start and Konsistenz.
- **Empty cell border contrast:** `.tl-cells .cell.e` uses `rgba(255,255,255,.11)` and today's unfilled cell `.tl-cells .cell.now` uses `rgba(255,255,255,.28)` so the 14-day grid stays legible on dark glass at OLED brightness without changing the global `--border-soft` token used elsewhere.
- **Matching completed sessions per day:** in `renderOverview()`, build a map `dayId -> Set<startOfDay(h.date)>` once from `db.history.filter(h => h.dayId && h.planId === db.activePlanId)`. Check membership for each of the 14 local calendar days ending today (`today - 13` through `today`). Note: `getLastSession(day.id)` remains unchanged because day IDs are generated per plan; adding the `planId === db.activePlanId` check on the cell map strictly enforces the confirmed spec rule.
- **Empty plan state:** when `db.plan.days.length === 0`, set `#days-tl-head.hidden = true`, clear `#days-plan`, and render the existing empty note.
- **Accessibility:** `#days-tl-head` and `.tl-cells` carry `aria-hidden="true"` since the day card itself already carries the name and relative last-trained label and cells are not interactive.

### Stored data

The stored shape does not change. `tvrd_db` stays at version 5 with no migration.

### Precached assets

None change. `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [Card height increases on Tage] → With 5 days (the product owner's split), all 5 cards fit on 375×812 px without scrolling. With 6–7 days, the list scrolls cleanly underneath the fixed weekday header.
- [Empty cell border opacity tuned for dark theme] → If empty cells still look too faint or too loud on the real iPhone, the `.tl-cells .cell.e` alpha can be adjusted later as a token-level tweak without changing specs.
- [Reversing LL-95 puts a calendar view on Tage alongside Konsistenz] → Accepted by the product owner (2026-12-20 / 2026-12-21); no volume, trend, or duration is added, keeping analysis in Statistik.
