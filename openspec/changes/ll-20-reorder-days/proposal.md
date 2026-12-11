# Proposal

## Why

LL-20 "Trainingstage umsortieren": the order of the training days in a plan is fixed once the days exist, so the plan cannot follow what training shows, for example that shoulders and triceps work better before legs. The order also decides which day the app suggests next, so a fixed order means a fixed rotation.

## What Changes

- In the Plan tab a training day can be moved to another position in the plan by pressing and holding its header and dragging it.
- The interaction gives clear feedback while it happens: the held day lifts, the other days make room, the target position is visible, and the moved day is marked briefly after the drop.
- The new order applies immediately everywhere the app follows the plan order: the day suggested next on the start screen and the order in which the statistics list the days.
- Statistics values stay the same. Only the order in which days appear changes.
- A training day keeps its colour when it moves. The colour belongs to the day, no longer to its position in the plan. Existing data is migrated so that every day keeps the colour it shows today.
- Day colours come from one pool of 7 colours. A new day gets a colour that is free in its plan, the colour of a deleted day is free again, and a copied plan keeps the colours of its days.
- **BREAKING** A plan holds at most 7 training days. Until now the number was unlimited. The product owner's reason (2026-12-11): a week is one cycle, so there is no eighth day and no eighth colour.
- While a workout is paused, days can still be reordered, including the day being trained. The content of that day stays locked as it is today.
- There is no hint text for the interaction. The product owner's reason (2026-12-11): the interaction has to be intuitive, and that is what makes it easy to find. A hint for something that should be intuitive would be the anti-pattern.

### Non-goals

- Reordering training days anywhere other than the Plan tab.
- Moving "Tag löschen" out of the day header. That is its own story, LL-94 "Tag löschen aus dem Tag-Kopf nehmen".
- Any change to how exercises are moved or grouped inside a day.

## Capabilities

### New Capabilities

- `training-day-order`: the order of the training days within a plan, how the user changes it in the Plan tab, and what follows that order (suggested next day, order of days in the statistics).
- `training-day-color`: the colour that identifies a training day and stays with it.
- `training-day-limit`: how many training days a plan can hold.

### Modified Capabilities

None. There are no specs yet.

## Impact

- `index.html`: rendering and gestures of the day list in the Plan tab, the day colour lookup (`getDayColor` and its call sites), `migrateDB`.
- Stored data: a training day in `tvrd_db` gains a colour. This is a change to the stored shape and needs a migration. The key stays `tvrd_db`.
- The existing press-and-hold on an exercise handle (superset selection) lives in the same list and has to keep working.
- Adding a training day in the Plan tab: it has to respect the limit of 7.
- Tests: new `tests/training-day-order.spec.js`, `tests/training-day-color.spec.js` and `tests/training-day-limit.spec.js`, including data in the old shape.
- Story map: the Plan card has to be checked.
- Logging is not touched.
