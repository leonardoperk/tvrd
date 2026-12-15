# Design

## Context

See `proposal.md` for the motivation and `specs/` for the requirements. The look and every sheet are settled in `docs/design-prototype.html`. This document covers how the prototype gets into `index.html`.

What shapes the approach:

- The app is one file, `index.html`, with inline CSS and vanilla JavaScript. Screens are `div.screen` elements that render functions fill (`renderFocusHome`, `renderOverview`, `renderPlan`, `renderStats` and others). Sheets are eleven `div.modal-overlay` elements with fixed markup (`modal-exercise`, `modal-pick-exercise`, `modal-fork`, `modal-day`, `modal-backlog`, `modal-confirm`, `modal-finish` and others).
- The styles grew in layers. The block `DESIGN-EBENE 2026` overrides older rules for some screens, others still use the older rules. That is where the different styles come from.
- The prototype is a design document, not the app. Its markup and CSS are the target. Its JavaScript is demo logic with fixed data and is not ported.
- The press-and-hold gestures of the Plan tab (reorder days, pick exercises for a superset, move exercises) hang on the markup of the plan and on data attributes (`data-day-id`, `data-ex-row`, `data-solo`, `data-ss-row`).
- 34 tests exist for three capabilities. They reach the Plan tab and "Tag löschen" through markup that changes.

Product decisions behind this design, with the product owner's reasons:

- 2026-12-12: of two proposals the product owner chose "Leitfarbe": "vorschlag 2 leitfarbe gefällt mir besser". Guiding sentence: "das design unterstützt und gibt, statt auf sich zu ziehen."
- 2026-12-13: the main action carries the day colour ("in tagesfarbe bitte"), the background is neutral ("ja bitte auf neutral umstellen"), two tones of the colour pool change because they were too close to the red for attention ("ändere einfach die farbe").
- 2026-12-13: four places with new behaviour accepted as proposed ("die 4 stellen passen alle mit deinen vorschlägen"): tap on a plan row opens "Übung bearbeiten", removing with "Rückgängig", new maximum weights on the finish screen, "Verwerfen" instead of "Abbrechen".
- 2026-12-11: deleting a day leaves the day header and goes into the edit sheet (LL-94), because deleting there "kann schnell mal ausversehen passieren".
- 2026-12-15: adding a past day in one step: "spare mir gerne den einen tap."
- 2026-12-15: name, sets and target reps stay required for an exercise: "die drei bleiben pflichtfelder."
- 2026-12-15: "Aktive Erholung" on Start: "sofort loggen, brauchen dann allerdings auch weg zum rückgängig machen."
- 2026-12-15: "Aktive Erholung" for a past day gets the same way back: "bitte dort denselben weg zurück einbauen."
- 2026-12-15: target reps: "nur zahlen sind als eingabe erlaubt und korrekt bis muss größer sein als von."

## Goals / Non-Goals

**Goals:**

- Every screen and sheet is built from the same few parts, so that a later change to one part reaches all screens.
- After the port the file holds one set of styles for these parts. The older rules for replaced parts are gone, not overridden.
- The functions behind the screens (logging, pausing, suggestions, statistics, supersets, plans) run as before. Only the places named in the proposal behave differently.
- The existing 34 tests keep their scenarios and pass.

**Non-Goals:**

- Porting the JavaScript of the prototype.
- Splitting `index.html` into several files. It is allowed, but it is a different change.
- Any change to the stored data.
- Touching `screen-history` and `.set-check`. They are dead code and stay as they are.

## Decisions

### 1. Build the shared parts first, then the screens

The port starts with the parts every screen uses: tokens, rail, cell, figures bar, list row, add row, card, the buttons (filled, glass, word), form field, sheet, question, message. Then the screens follow one by one and only compose these parts.

Why: the product owner's criterion is one design language on all screens. If each screen is restyled on its own, the differences come back in the details. With shared parts a rule like "at most one filled action" or "a rail is never nested" is built once.

Alternative considered: restyle screen by screen in place. Rejected, it is the way the current differences arose.

### 2. Take the class names of the prototype, remove the old rules

The new markup uses the class names of the prototype. For every replaced part the old CSS rules and the old markup are removed in the same step. New rules go into the block `DESIGN-EBENE 2026`.

Why: two sets of names for the same part are two design languages in one file. A reader of the prototype finds the same names in the app.

Alternative considered: keep the old class names and override their rules. Rejected, the override layers are the reason the file is hard to change today.

Before a rule is removed, the class is searched in the whole file, including strings in JavaScript.

### 3. One sheet, one question, one message

- The eleven overlays stay as elements with their ids and their open and close functions, because the code and the tests address them. Their inner markup changes to the one sheet layout: title (with the way back where the sheet opens from another sheet), content, actions.
- A sheet that belongs to a day gets the day through one helper that sets the day colour on the sheet element when it opens. Rail and main action read that colour. Without a day the sheet is neutral. No sheet decides on its own how it shows colour.
- `showConfirm` becomes the one question: two equal buttons, labels passed in, and a flag for the answer that deletes or discards (red word).
- `showToast` gets an optional undo. With undo the message shows "Rückgängig" and stays longer.

Alternative considered: one single sheet element whose content is written by script, as in the prototype. Rejected: it would rewrite every open and close path of the app and the tests for no visible gain.

### 4. Undo keeps a copy in memory, the stored shape stays

- Removing an exercise: before the removal the app keeps a copy of the day's list of exercises and, where the removal dissolves a superset, of that superset's entry. "Rückgängig" writes both back and saves.
- "Aktive Erholung", on Start and for a past day: "Rückgängig" removes the history entry that was just added, by its id.
- The copy lives only as long as the message. It is dropped when the message goes, when another message replaces it, and when the plan is changed in any other way in between.

Why: a way back without a new field in the stored data. The stored shape does not change and `migrateDB` stays untouched.

Alternative considered: mark entries as removed in the data and clean up later. Rejected: a new stored field needs a migration and tests with old data, for a way back that lasts a few seconds.

### 5. Required fields and number fields are decided in one place

Creating and editing an exercise already share one sheet and one save function. One check decides whether "Speichern" is available: name, sets and the lower target reps are filled, and the upper target reps, if given, are greater than the lower. The same check shows or hides the line "Wdh bis muss größer sein als von." The day sheet uses the same pattern for the name.

The number fields for sets, target reps and pause become text fields with a numeric keyboard that drop every character that is not a digit. A field of type number accepts "e", "-" and "." in some browsers, which the spec excludes.

Target reps stay stored as today: "8-10" or "10".

### 6. The finish screen takes new maximum weights from the statistics

The list of new maximum weights on the finish screen is computed with the same rule that feeds the screen "PRs" (`prEvents`): the first training of an exercise is no new maximum weight. The mark "PR" during a training already follows that rule.

Why: one rule, so that the finish screen, the mark in the training and "PRs" cannot disagree.

The finish screen leaves out "Dauer" when the training was started for a past date. The app knows that from the session itself, not from a duration of 0.

### 7. The colour pool changes two values

`DAY_PALETTE` keeps its seven places. Place 3 becomes `#e794ba`, place 7 becomes `#6e9bfb`. A day stores its place, so every day keeps its place and two places show a new tone. The capability `training-day-color` is not affected: its scenarios speak of places and of days being told apart, not of tones.

### 8. Tests check what the user sees

- One file per new capability in `tests/`, one test per scenario, named like the scenario. That is 116 new tests in eight files, plus the three scenarios of the modified requirement, which exist already.
- A scenario about colour is checked as colour: small helpers read the computed colour of a rail, of a cell or of a button and compare it with the colour of the day or with the neutral tone. A test that only checks a class name would pass with broken styles.
- `tests/helpers.js` grows: exercises with their values, an exercise in two days, supersets, history with weights, rest days, a paused training with logged sets, a training of another plan.
- The existing tests keep their scenario names. Only the way to the controls changes (for example "Tag löschen" through "Tag bearbeiten").

### 9. One pull request, built in slices

The product owner decided on one change (2026-12-15). On the branch the work lands in commits that each leave the app working and the tests green:

1. Spec (proposal, specs, design, tasks).
2. Shared parts and tokens, tab bar, message and question.
3. Start and Tage.
4. Training and finish screen, including "Verwerfen".
5. Plan tab: day header, rows, the sheets for exercises and days.
6. Adding a past day, "Aktive Erholung" on Start.
7. Statistik with its four screens.
8. Removal of rules and markup that nothing uses any more, story map, README screenshots.

Why slices: a failure shows in the slice that caused it. Why one pull request: a half-ported app on `main` would be exactly the state the criterion excludes.

## Risks / Trade-offs

- [The gestures in the Plan tab break with the new markup] → the data attributes the gesture code reads stay on the new elements. The tests of `training-day-order` cover reordering days and run after every slice. Picking exercises for a superset and moving exercises have no tests yet and are checked by hand in slice 5 and in the iPhone test.
- [A tap that ends a press-and-hold opens "Übung bearbeiten"] → the tap on a row is ignored when a hold or a drag has started, with the same guard the pick mode uses today.
- [An old rule that is still needed gets removed] → search per class before removal, and the removal is its own slice at the end, so that a visual regression points at it.
- [Undo restores a stale copy] → the copy is dropped on any other change to the plan. Covered by the rule in decision 4.
- [Dark text on a day colour is hard to read] → measured for the template on all seven colours (at least 4,6:1). The values are the same in the app. Checked again by screenshot per day colour in slice 2.
- [Safari renders sheets, blur and the keyboard differently] → not covered by the tests. The product owner tests on the iPhone before the merge is confirmed as done.
- [The change is large for one review] → the slices are separate commits, and every slice ends with screenshots at 375 px next to the prototype.
- [116 new tests make the suite slower] → the tests run in parallel as today. If the check takes longer than a few minutes, that is accepted for this change.

## Migration Plan

- Stored data: the shape does not change. No migration, `migrateDB` is not touched. Existing data shows the new design at once. Days on place 3 and 7 of the pool show the new tones.
- Precached assets: unchanged. Only `index.html` changes, the font is inline in it. `CACHE` in `sw.js` is not bumped.
- Going live: merge of the pull request with the product owner's go-ahead, then check tvrd.app with a cache-busting query.
- Rollback: revert the merge commit. Because the stored data does not change, the old version reads everything the new one wrote, including rest days and exercises created in the meantime.

## Open Questions

- The header video in the README shows the old design. It can be recorded again after the merge. Who records it and when does not change the specs or the tasks.
