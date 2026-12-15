# Tasks

Every test is named exactly like its scenario and grouped under its requirement with `test.describe`, in `tests/<capability>.spec.js`. Run `npm test` before a task is checked off. The target for markup and styles is `docs/design-prototype.html`. Each group is one commit that leaves the app working and all tests green (design.md, decision 9).

## 1. Test helpers

- [x] 1.1 Extend `makeDb` in `tests/helpers.js`: exercises with name, sets, target reps, step and pause, an exercise that lies in two days, a superset, history with weights per set, rest days, a paused training with logged sets, a training of another plan. Verify that the 34 existing tests still pass.
- [x] 1.2 Add helpers that read what the user sees: the colour of a rail, of a cell and of a button, whether an action is filled, whether an outline is dashed, and the colour of a day from its place in the pool. Verify with one throwaway assertion per helper against the current app, removed again before the commit.

## 2. Shared parts

- [x] 2.1 Port the tokens and the parts every screen uses from the prototype into the block `DESIGN-EBENE 2026`: rail, cell, figures bar, list row, add row, card, the three buttons (filled, glass, word), form field, sheet layout, question, message. Verify that `npm test` passes and that no screen changed yet, by screenshot of Start at 375 px.
- [x] 2.2 Change places 3 and 7 of `DAY_PALETTE` to `#e794ba` and `#6e9bfb`. Verify with the tests of `training-day-color` and by screenshot of a plan with 7 days.
- [x] 2.3 Make the background neutral and port the tab bar with the neutral mark for the selected tab. Verify with the test "Selected tab is neutral" in `tests/design-language.spec.js`.
- [x] 2.4 Give `showConfirm` two equal buttons, labels passed in and a flag for the answer that deletes or discards. Give `showToast` an optional undo that shows "Rückgängig", stays 5 seconds and is dropped when another message replaces it. Verify by calling both from the existing confirm and message paths: `npm test` passes, screenshot of one question and one message.
- [x] 2.5 Add the helper that sets the day colour on a sheet when it opens, so that rail and main action read it, and leaves a sheet without a day neutral. Verified by the tests of groups 5 and 6.

## 3. Start and Tage

- [x] 3.1 Port Start in its states ready, paused, trained today and without a plan: name of the day, "Zuletzt …", week strip, exercises with a bracket for a superset, one main action, the quiet line below it. Remove volume, trend, "Alle Tage" and the hint on days not trained. Verify with the 6 tests of "Start shows the next training and one action", "Start shows a paused training", "Start after a training today" and "Start without a plan".
- [x] 3.2 Port the Tage tab: one row per day with rail, name and "heute", "gestern", "vorgestern", "vor n Tagen" or "Noch kein Training", and "Empfohlen" on the day Start shows. Verify with the 5 tests of `day-overview`.
- [x] 3.3 Port the detail of a day to the shared parts (header with rail, figures bar, rows, main action). No change to what it shows. Verify by screenshot next to the prototype.
- [x] 3.4 Add the design-language tests this group makes true: "Day rows carry their rail", "Start fills its main action with the colour of the next day", "Main action without a day is neutral", "Superset is bracketed on Start". Verify that they pass.
- [x] 3.5 Verify by screenshot at 375 px: Start in its four states, Tage and the detail of a day, each next to the prototype.

## 4. Training and finish

- [x] 4.1 Port the training to the shared parts: header with rail, exercise cards, set rows, the pause control as the one area in the day colour while it runs and red when it is over, "Training beenden" unfilled. The fields and taps for logging stay as they are. Verify with the tests "Running pause carries the day colour", "Training without a running pause has no filled area", "Pause that is over turns red" and "Only sets that are not logged are dashed".
- [x] 4.2 Rename the action to "Verwerfen" and change the question to "Training verwerfen?" with "Weitermachen" and "Verwerfen". Record the product owner's decision of 2026-12-13 as a code comment. Verify with the 4 tests of "Discarding a training asks first".
- [x] 4.3 Port the finish screen: "Training beendet", day, date, the figures "Sets", "Dauer", "Volumen", one action "Zurück zum Start", no emoji. Verify with the 2 tests of "The finish screen sums up the training" and the test "Finish screen shows no emoji".
- [x] 4.4 List the new maximum weights of the training on the finish screen, computed with the rule of the screen "PRs" (design.md, decision 6). Verify with the 3 tests of "The finish screen lists new maximum weights".
- [x] 4.5 Port the bar of a paused training above the tabs and the sheet "Training beenden?" to the shared parts. Verify by screenshot at 375 px next to the prototype: training with a running pause, pause over, the question "Training verwerfen?", the sheet "Training beenden?", the finish screen with and without new maximum weights.

## 5. Plan tab: days and plans

- [x] 5.1 Port the Plan tab frame: title "Plan", the line with the plan name, the day cards with rail, the day header with pencil and arrow and no control to delete, the row "Tag". Keep the data attributes the press-and-hold code reads. Verify that the tests of `training-day-order` and `training-day-limit` pass after their selectors follow the new markup, with unchanged scenario names.
- [x] 5.2 Port "Neuer Tag" and "Tag bearbeiten": the field "Name des Tages", the main action not available while the name is empty or spaces only. Verify with the 3 tests of "A new day needs a name" and the 2 tests of "A day is renamed in its sheet".
- [x] 5.3 Move "Tag löschen" into "Tag bearbeiten" with the question "Tag löschen?". Record the product owner's reason of 2026-12-11 (LL-94) as a code comment. Verify with the 4 tests of "A day is deleted from its sheet" and with the existing tests that delete a day, now through the sheet.
- [x] 5.4 Hide the pencil on the day of a paused training. Verify with the 2 tests of "The day of a paused training cannot be edited or deleted".
- [x] 5.5 Port the plan list, "Neuer Plan" and "Plan bearbeiten": neutral mark for the active plan, the row "Plan", the way back in the title, "Plan löschen" as a red word with the question. Verify with the tests "Active plan is marked neutral", "Plan list adds a plan through a row", "Deleting a plan asks with two equal answers", "Neuer Plan leads back to the plan list", "Sheet without a day carries no rail" and "Deleting is a red word".
- [x] 5.6 Verify by screenshot at 375 px next to the prototype: plan with 5 and with 7 days, a day held and dragged, "Neuer Tag", "Tag bearbeiten", the question "Tag löschen?", the plan list, the day of a paused training.

## 6. Plan tab: exercises

- [x] 6.1 Port the exercise rows and the superset block of an open day: rows without pencil and cross, a tap opens "Übung bearbeiten", a tap during the superset selection picks, a tap that ends a hold or a drag does nothing. Verify with the 4 tests of "A tap on an exercise opens its sheet" and by hand that reordering exercises and the superset selection still work.
- [x] 6.2 Port the exercise sheet for create and edit with one check for both (design.md, decision 5): required fields, two digit-only fields for the target reps, the line "Wdh bis muss größer sein als von.", defaults for step and pause. Record the product owner's two decisions of 2026-12-15 as code comments. Verify with the 5 tests of "Saving an exercise needs its required fields" and the 6 tests of "Target reps are numbers, and the upper value is greater than the lower".
- [x] 6.3 Replace the question before removing an exercise by "Entfernen" in the sheet with the message "Übung entfernt" and "Rückgängig" (design.md, decision 4), including a superset that dissolves and comes back. Record the product owner's decision of 2026-12-13 as a code comment. Verify with the 6 tests of "Removing an exercise can be taken back".
- [x] 6.4 Port "Übung hinzufügen": search, "Neue Übung" as the first row, the exercises not in the day, same names told apart, the two empty texts, a tap adds at once. Verify with the 6 tests of "Adding an exercise goes through one list".
- [x] 6.5 Port "Superset bearbeiten" and "Superset erstellen" to the shared parts, with the row to add an exercise and "Auflösen" not red. Verify with the 2 tests of "Adding an exercise to a superset".
- [x] 6.6 Show "Liegt in n Tagen." in the sheet of an exercise that lies in several days, remove the mark in the row, and port the sheet "In mehreren Tagen oder Plänen". The superset and the several-plans wording follow the same sheet. Verify with the 6 tests of "An exercise in several days says so when it is edited".
- [x] 6.7 Add the design-language tests this group makes true: "Open day carries one rail, its exercises none", "Sheet of a day carries the rail of that day", "Main action of a sheet takes the colour of its day", "Dissolving a superset is not red", "Controls for adding are not dashed", "Plan tab adds exercises and days through rows", "Removing an exercise does not ask", "Neue Übung leads back to the list of exercises", "Superset is bracketed in the Plan tab". Verify that they pass.
- [x] 6.8 Verify by screenshot at 375 px next to the prototype: an open day with a superset, "Übung bearbeiten", the hint for the target reps, "Übung hinzufügen" with a search and without a hit, "Neue Übung", the message with "Rückgängig", the sheet for an exercise in several days, "Superset bearbeiten".

## 7. Past days and rest

- [x] 7.1 Make "Tag nachtragen" one step: the sheet lists the training days with their rail and "Aktive Erholung" below, a tap on a day opens its training for that date. Record the product owner's reason of 2026-12-15 as a code comment. Verify with the 4 tests of "A past day is added in one step" and the 2 tests of "Adding a past day while a training is paused".
- [x] 7.2 Add "Rückgängig" to the message "Aktive Erholung nachgetragen". Verify with the 3 tests of "A rest day added for a past date can be taken back" and the test "Messages carry no check mark".
- [x] 7.3 Log "Aktive Erholung" on Start at once with the message "Aktive Erholung geloggt" and "Rückgängig", and show "Aktive Erholung heute geloggt" in place of the action afterwards. Record the product owner's reason of 2026-12-15 as a code comment. Verify with the 4 tests of "Aktive Erholung is logged at once and can be taken back".
- [x] 7.4 Leave out "Dauer" on the finish screen of a training that was started for a past date. Verify with the test of "A training added for a past day shows no duration".
- [x] 7.5 Verify by screenshot at 375 px next to the prototype: the sheet "Tag nachtragen", a training for a past date, its finish screen, Start right after "Aktive Erholung" and after the message is gone.

## 8. Statistik

- [x] 8.1 Port the Statistik tab and the screens "Progression", "PRs" and the screen of one exercise to the shared parts: rail per exercise row or once per group, a trend as a number in green, red or neutral, neutral filter. Verify with the 3 tests of "An exercise in the statistics shows its day", the 2 tests of "A trend is a number in the colour of its direction" and the test "Active filter is neutral".
- [x] 8.2 Port "Konsistenz": the figures in one bar above the weeks, cells in the day colour, grey for another plan, dark for "Aktive Erholung", the legend. Verify with the 3 tests of "Konsistenz shows its figures above the weeks" and the 3 existing tests of "Statistics follow the new order", whose selectors follow the new markup.
- [x] 8.3 Verify by screenshot at 375 px next to the prototype: Statistik, "Progression" with each filter, the screen of one exercise, "PRs", "Konsistenz", a training opened from "Konsistenz".

## 9. Whole app

- [x] 9.1 Add the test "No screen shows two filled actions", which walks through every screen. Verify that it passes.
- [x] 9.2 Remove the styles and markup that nothing uses any more, one class at a time after a search in the whole file including strings in JavaScript. Leave `screen-history` and `.set-check` alone. Verify that `npm test` passes and that the screenshots of groups 3 to 8 are unchanged.
- [x] 9.3 Verify the whole app by screenshot at 375 px width: every screen and every sheet once with each of the 7 day colours on the main action, text on the colour readable.
- [x] 9.4 Check every card of the story map (`docs/story-map.html` and `story-map.md`) against the app and update the affected cards. Regenerate `docs/story-map.png` only if the content changed. Verify by reading the two files next to the list of changed behaviour in proposal.md.
- [ ] 9.5 Regenerate the README screenshots from the new design with identical file names. Verify that every image the README links exists and shows the new design.
- [x] 9.6 Run `openspec validate --all --strict` and `npm test`. Verify that both pass, with 150 tests.

## Workflow follow-up

- Verify the change against its specs, then archive it.
- Open the pull request, wait for the check `check`, merge with a merge commit only with the product owner's go-ahead.
- After the merge, wait one to two minutes and check tvrd.app with a cache-busting query.
- The product owner tests on the iPhone: sheets with the keyboard open, the press-and-hold gestures in the Plan tab, the pause control, blur.
- Close LL-94 together with LL-95 once the app is live.
- Record the header video of the README again with the new design.
