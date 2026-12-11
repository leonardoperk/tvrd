# Tasks

Every test is named exactly like its scenario and grouped under its requirement with `test.describe`. Run `npm test` before a task is checked off.

## 1. Test helpers

- [x] 1.1 Add `tests/helpers.js` with a function that writes a given database to `tvrd_db` before the app loads (current shape and the shape of version 3, plans with days A, B, C and optional history). Verify with a first test in `tests/training-day-order.spec.js` that opens the Plan tab and finds the seeded days in order.
- [x] 1.2 Add a helper that presses and holds a day header and drags it to a target day with touch events sent through the browser's input pipeline. Verified by the tests of group 2.

## 2. Reorder in the Plan tab

- [x] 2.1 Port the styles for the lifted day, the placeholder, the collapsed list and the mark after the drop from `docs/design-prototype.html` into the block `DESIGN-EBENE 2026` in `index.html`. Verify by screenshot at 375 px width once 2.2 is in place.
- [x] 2.2 Implement press and hold on the day header (300 ms, cancel after 8 px, buttons excluded), the drag, and the drop that reorders the days of the active plan, saves and renders the Plan tab again with the same days open. Record the product owner's reasons from design.md (decisions 1 and 2) as code comments. Verify with the 7 tests of "Reorder training days in the Plan tab" in `tests/training-day-order.spec.js`.
- [x] 2.3 Implement the feedback while a day is held and after the drop. Verify with the 5 tests of "Feedback while a day is being moved".
- [x] 2.4 Check at 375 x 812 with 7 days that every collapsed day header can be reached while dragging. If the last one cannot, scroll the list to its top on lift. Verify by screenshot of the lifted state with 7 days.

## 3. What follows the order

- [x] 3.1 Add the 2 tests of "Suggested next day follows the new order". Record the product owner's reason (design.md, decision 4) as a code comment at the function that picks the suggested day. No change to the logic is expected. If a test fails, fix the cause.
- [x] 3.2 Add the 3 tests of "Statistics follow the new order". No change to the logic is expected.
- [x] 3.3 Keep the header of the day in a running or paused workout as a drag target while its content stays locked, with the reason from design.md (decision 5) as a code comment. Verify with the 3 tests of "Reordering while a workout is paused".

## 4. Colour belongs to the day

- [x] 4.1 Add the migration to version 4 in `migrateDB` (every day in every plan gets `color`, the slot of its position modulo 7) and raise `CURRENT_VERSION` to 4. Verify with the 3 tests of "Existing data keeps the colours it shows today" in `tests/training-day-color.spec.js`, which load data in the shape of version 3.
- [x] 4.2 Let the day colour lookup read the slot from the day, with the product owner's reason (design.md, decision 6) as a code comment. Verify with the 3 tests of "A training day keeps its colour".
- [x] 4.3 Give a new day the lowest free slot of its plan. Verify with the 3 tests of "A new day gets a free colour".
- [x] 4.4 Add the test of "A copied plan keeps the day colours". No extra code is expected, the copy takes over the day objects.

## 5. At most 7 days per plan

- [x] 5.1 Do not render the "+" button in the Plan tab while the active plan holds 7 or more days, and check the limit again when the dialog "Trainingstag hinzufügen" saves. Record the product owner's reason (design.md, decision 7) as a code comment. Verify with the 3 tests of "A plan has at most 7 training days" in `tests/training-day-limit.spec.js`.
- [x] 5.2 Check `docs/story-map.html` and `story-map.md` for the Plan card: reordering days, the fixed colour per day and the limit of 7. Update both in this change if the card is affected, and regenerate `docs/story-map.png` only if the content changed. Verify by opening the story map and reading the card.

## 6. Integration

- [x] 6.1 Run `npm test` and `openspec validate --all --strict`. Both pass.
- [x] 6.2 Verify the result by screenshot at 375 px width: Plan tab at rest, a day lifted, the day after the drop with its colour unchanged, and a plan with 7 days without the "+" button.

## Workflow follow-up

- Verify the change against its specs, then archive it. Spec, code and archive are separate commits.
- Open a pull request. The check `check` must pass.
- The product owner exports a backup on the iPhone before the merge.
- Merge only with the product owner's explicit go-ahead, as a merge commit.
- After the merge, verify tvrd.app with a cache-busting query.
- The product owner tests on the iPhone: hold against scroll, the hold time of 0.3 s, the drag itself.
