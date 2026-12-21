# Tasks

Every test is named exactly like its scenario and grouped under its requirement with `test.describe`. Run `npm test` before a task is checked off. The UI is ported from `docs/design-prototype.html`, not designed in `index.html`.

## 1. Red-Green tests

- [ ] 1.1 Add 9 Playwright tests to `tests/day-overview.spec.js` under `test.describe('A day card shows a 14-day timeline of its trainings', ...)`, named 1:1 like the 9 scenarios, and verify they fail RED before implementation.

## 2. Implementation

- [ ] 2.1 Port the 14-day timeline CSS (`.tl-head`, `.tl-cells`, empty cell border contrast, `#screen-overview .body` top padding) into `DESIGN-EBENE 2026` in `index.html` and add `#days-tl-head` between `.top` and `#day-list` in `#screen-overview`.
- [ ] 2.2 Update `renderOverview()` in `index.html` to render the 14 rolling local calendar days header and per-day cells from completed active-plan sessions in `db.history`, hiding `#days-tl-head` when the plan is empty, and record product owner rationales from `design.md` as code comments. Run `npm test` and verify all tests pass.

## 3. Story map and README

- [ ] 3.1 Update the Tage tab card in `docs/story-map.html` and `story-map.md` to reflect the 14-day timeline, and regenerate `docs/story-map.png` (1326 px wide, dark scheme, scale 1, fullPage). Verify by opening the regenerated image.
- [ ] 3.2 Check `README.md` passages referencing Tage / Overview (lines 17 and 79) and prepare proposed wording for product owner approval before editing.

## 4. Verification

- [ ] 4.1 Run full `npm test`, `openspec validate --all --strict`, and 1:1 scenario-to-test parity check (0 missing, 0 skipped).
- [ ] 4.2 Verify rendered `index.html` by screenshot at 375 x 812 px: 5 days with trainings, 7 days scrolled to bottom (fixed header non-overlapping), and empty plan (header hidden).

## Owner Gates

Before merge: approve proposed `README.md` wording (and decide whether `docs/overview.png` stays as is for now).
After merge (optional): verify on iPhone Safari (OLED contrast of empty cells, scrolling with 6-7 days).

## Workflow follow-up

- Verify the change against its specs with an independent reviewer, then archive it. Spec, code and archive are separate commits.
- Open a pull request. The check `check` must pass.
- Merge only with the product owner's explicit go-ahead, as a merge commit.
- After the merge, verify tvrd.app with a cache-busting query.
