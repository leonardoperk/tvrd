# Tasks

Every test is named exactly like its scenario and grouped under its requirement with `test.describe`. Run `npm test` before a task is checked off. The UI is ported from `docs/design-prototype.html`, not designed in `index.html`.

## 1. Unique day names

- [ ] 1.1 Add one function that answers whether a day name is taken in the active plan: trimmed, case ignored, the edited day left out by its id. Record the product owner's words from design.md (decision 4) as a code comment. Verified by the tests of 1.3.
- [ ] 1.2 Add the line "Diesen Namen gibt es im Plan schon." below the field in `modal-day`, hidden by default, with its style ported from the prototype into the block `DESIGN-EBENE 2026`. Let `checkDayModal` disable the main action and show the line while the name is taken, and let `saveDayModal` refuse a taken name. Record the reason from design.md (decision 5) as a code comment. Verified by the tests of 1.3.
- [ ] 1.3 Add the 10 tests of "A day name is unique within its plan" to `tests/training-day-editing.spec.js`, including the one that loads data with two days named "B". Verify that all of them pass.

## 2. Duplicate a day

- [ ] 2.1 Add "Duplizieren" to the sheet "Tag bearbeiten" between "Tag löschen" and "Speichern", and the sheet state "Tag duplizieren": title, field, main action "Duplizieren", the colour the copy gets, the field not focused. A name changed in "Tag bearbeiten" and not saved is dropped. Record the reasons from design.md (decisions 1, 2 and 9) as code comments. Verify with the 4 tests of "Tag bearbeiten offers Duplizieren" in the new `tests/training-day-duplicate.spec.js`.
- [ ] 2.2 Fill the field with the offered name: the name of the source and the smallest free number from 2 up, a number at the end counted on. Record the product owner's words from design.md (decision 3) as a code comment. Verify with the 5 tests of "The copy is offered a name with a number".
- [ ] 2.3 Implement the main action: a new day at the end of the plan with a new id, the name from the field, a free colour and the exercises of the source in a new list, then the message "Tag dupliziert". Check the limit of 7 again before adding. Record the reasons from design.md (decision 7) as a code comment. Verify with the 3 tests of "The copy lands at the end of the plan".
- [ ] 2.4 Use the name check of group 1 in "Tag duplizieren" with no day left out, so the name of the source counts as taken. Verify with the 3 tests of "The copy needs a free name".
- [ ] 2.5 Add the 4 tests of "The copy is a day of its own". No extra code is expected. If a test fails, fix the cause.
- [ ] 2.6 Add the 2 tests of "Duplicating while a training is paused". No extra code is expected. Record the product owner's words from design.md (decision 8) as a code comment where the pencil of the trained day is left out.

## 3. Limit and colour

- [ ] 3.1 Leave "Duplizieren" out of the sheet "Tag bearbeiten" while the plan holds 7 days. Record the reason from design.md (decision 6) as a code comment. Verify with the 2 tests of "A full plan offers no Duplizieren" in `tests/training-day-limit.spec.js`.
- [ ] 3.2 Add the 2 tests of "A duplicated day gets a free colour" to `tests/training-day-color.spec.js`. Verify that the sheet "Tag duplizieren" and the copy carry the same colour.

## 4. Story map and README

- [ ] 4.1 Check `docs/story-map.html` and `story-map.md`: the card "Copy / duplicate a training day" moves from idea to done, and the count "By pain" changes with it. Update both in this change and regenerate `docs/story-map.png`, because the content changes. Verify by opening the story map and reading the card.
- [ ] 4.2 Check whether `README.md` describes what the Plan tab can do. If a text there needs a change, put the wording to the product owner and write it only after his go-ahead. Verify by naming the checked passages in the pull request.

## 5. Integration

- [ ] 5.1 Run `npm test` and `openspec validate --all --strict`. Both pass.
- [ ] 5.2 Verify the result by screenshot at 375 px width: "Tag bearbeiten" with its three actions, "Tag duplizieren" with the offered name, "Tag duplizieren" with a taken name and the line, the Plan tab after duplicating, and "Tag bearbeiten" in a plan with 7 days.

## Workflow follow-up

- Verify the change against its specs, then archive it. Spec, code and archive are separate commits.
- Open a pull request. The check `check` must pass.
- The stored shape does not change, so no backup is needed before the merge.
- Merge only with the product owner's explicit go-ahead, as a merge commit.
- After the merge, verify tvrd.app with a cache-busting query.
- Owner task: the product owner tests on the iPhone. Duplicate a day, change the offered name with the keyboard up, try a taken name, check that the three actions of "Tag bearbeiten" fit in one line, open "Tag bearbeiten" in a plan with 7 days.
- After the test on the iPhone, LL-97 goes to Done.
