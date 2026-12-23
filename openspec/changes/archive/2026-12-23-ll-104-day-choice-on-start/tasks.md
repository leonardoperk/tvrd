# Tasks

## 1. Tests first

- [x] 1.1 Rewrite `tests/day-overview.spec.js`: one named Playwright test per scenario of the delta, grouped under its requirement. Remove the tests of the timeline requirement. Verify that the new tests fail on the current code for the missing behaviour.
- [x] 1.2 Update the tests of start-screen, backup-reminder, design-language and training-day-duplicate to their deltas. Adapt helpers that use the Tage tab or the detail of a day. Verify that changed expectations fail first.

## 2. Choice on Start

- [x] 2.1 Add the choice in memory and one function that returns the day of Start. Use it for name, colour, exercises and "Training starten". Clear it when a training is finished and when another plan becomes active.
- [x] 2.2 Port the name with its arrow and the sheet "Tag wählen" from `docs/design-prototype.html`, with pull down and tap beside it. No arrow while a training is paused and in a plan with a single day.
- [x] 2.3 Take the backup reminder away when the sheet opens, without counting it as shown. Redraw or close the sheet when the date changed in the background.
- [x] 2.4 Remove the Tage tab, the detail of a day, the timeline and their styles. Keep past trainings working. Update the two texts about plans.

## 3. Verification

- [x] 3.1 Check README.md, docs/story-map.html and story-map.md. Put README wording to the product owner before it is written. Regenerate the map image and the screenshots if their content changes.
- [x] 3.2 Inspect screenshots at 375 px: Start, sheet, chosen day, seven days, paused training, plan with a single day, past training.
- [x] 3.3 Run npm test, strict OpenSpec validation and the scenario parity check.

## Owner Gates

Before publication, the product owner approves each push and merge separately. After the merge, check on the iPhone: opening the sheet, pulling it down, starting another day.
