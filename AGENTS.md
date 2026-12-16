# Working on tvrd

Instructions for AI coding agents and anyone else changing this repo. The README explains the product and the thinking behind it. This file holds the working rules.

## What this is

tvrd is a personal gym tracker with one user, the product owner. It is a PWA built for the iPhone at 375 px width, dark theme, accent `#c8f135`. The UI is German.

The app is `index.html` with inline CSS and vanilla JavaScript, plus `sw.js`, `manifest.json`, icons and fonts. No framework and no build step. Staying in a single file is no longer a constraint.

Everything that is not UI is English: specs, tests, new code comments, commits and pull requests. Existing German comments stay as they are.

## Product rules

- **Logging with minimal input.** For every change that touches logging, ask first whether it reduces the taps needed.
- Entries count as logged by default. Confirming each entry was considered and rejected. The per-exercise progress bar only returns together with per-entry confirmation.
- A set row still distinguishes logged from not logged. The marked state is the exception (not logged, dashed), not the rule.
- **Module identity.** The same movement with the same parameters is one exercise module with one shared history. Different parameters make a different module.
- When the product owner gives a reason for a product decision, record it as a code comment at the place it applies.

## Data

- All data lives in localStorage under the key `tvrd_db`. Never change the key.
- A change to the stored shape needs a migration in `migrateDB` and tests with data in the old shape.

## Design

- Iterate in `docs/design-prototype.html`, then port to `index.html`. Do not design in `index.html`.
- Work at token level. Structural additions go into the block marked `DESIGN-EBENE 2026` in `index.html`.
- No white glass on a dark background. Use dark glass, and measure contrast against the brightest point of the gradient surface.
- The barbell icon is a placeholder. Do not polish it, the product owner is designing the final one.
- Verify UI changes with a screenshot at 375 px width, not only by reading values from the page.

## Things to leave alone

- `screen-history` and `.set-check` are dead code. Ignore them.
- Bump `CACHE` in `sw.js` only when precached assets change, not for edits to `index.html`.
- Keep the README screenshot file names identical. Regenerate `docs/story-map.png` only when the content of the story map changes.

## Specs

Changes are specified with [OpenSpec](https://github.com/Fission-AI/OpenSpec), pinned to version 2.3.0. Specs live in `openspec/specs/`, one capability per feature. The rules for the spec documents are in `openspec/config.yaml`.

- A story (a new function, an extension or a new design) gets a change with specs.
- A bug does not, unless the fix changes a scenario.
- Small visual tuning, refactoring, docs and tooling get no change. Small means: the value of an existing token changes (a colour, a spacing, a font size). No element is added, removed or moved.
- A new design for a screen or for the whole app is a story, also when no function changes. Its specs record what the user sees and can do, not visual values.
- Existing behaviour is not documented after the fact. A spec grows only through changes.

Never choose between two readings of a criterion. Put the question to the product owner.

## Tests

- `npm test` runs the Playwright tests: Chromium at 375 x 812 with touch, service worker blocked.
- One test per spec scenario, in `tests/<capability>.spec.js`, named exactly like the scenario and grouped under its requirement.
- A bug whose fix changes no scenario gets a test in `tests/regressions.spec.js`, grouped under its ticket key. The test has to fail on the code before the fix.
- Safari specifics are not covered. They stay with the manual test on the iPhone.
- After `git clone`: `npm install`, then `npx playwright install chromium`.

## README and story map

`README.md`, `docs/story-map.html`, `story-map.md` and `docs/story-map.png` always show the current state of the app. With every change to the app, check which README passages and which cards are affected and update them in the same pull request. README wording is put to the product owner before it is written.

## Branches, pull requests, going live

- `main` is the live app. GitHub Pages deploys every commit on `main` to tvrd.app.
- Never commit to `main` directly. Work on a branch and open a pull request.
- The check `check` must pass: `openspec validate --all --strict` and `npm test`.
- Merge only with the product owner's explicit go-ahead, once per merge. Use a merge commit, so the order spec, code, archive stays visible in the history.
- After a merge, wait one to two minutes and verify tvrd.app with a cache-busting query.
