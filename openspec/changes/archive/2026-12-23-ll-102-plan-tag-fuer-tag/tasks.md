# Tasks

## 1. Tests first

- [x] 1.1 Cover the plan-day-view scenarios with one named Playwright test per scenario. Verify failures on the accordion.
- [x] 1.2 Update scenario tests for training-day-order, training-day-editing, training-day-duplicate, plan-exercise-editing and design-language. Adapt affected navigation helpers and verify the new expectations fail first.
- [x] 1.3 Reproduce LL-18 in regression tests for edge scrolling, drop position and scroll restoration.

## 2. Plan

- [x] 2.1 Port the segment bar, day card, table and empty states from docs/design-prototype.html. Handle initial selection, tab changes and day mutations.
- [x] 2.2 Implement tap, swipe, superset selection and horizontal day reordering with paused workout protection.
- [x] 2.3 Stabilize exercise drag and scroll restoration. Preserve backup navigation.

## 3. Verification

- [x] 3.1 Check README.md, docs/story-map.html and story-map.md and update affected documentation with approved wording. Regenerate the map image if its content changes.
- [x] 3.2 Inspect screenshots at 375 px including long days, selection and empty states.
- [x] 3.3 Run npm test, strict OpenSpec validation and scenario parity checks.

## Owner Gates

Before publication, the owner approves each push and merge separately. After merge, check swipe, segment reordering and exercise drag on iPhone before closing LL-18.
