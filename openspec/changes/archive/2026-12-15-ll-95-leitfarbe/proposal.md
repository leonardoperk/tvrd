# Proposal

## Why

LL-95 "UI harmonisieren: Design Leitfarbe für alle Screens": the screens of the app were designed at different times and in different styles, so the app does not read as one. The product owner (2026-12-12): "wir haben derzeit unterschiedliche design-styles implementiert und die app wirkt unharmonisch", for example "Alle Tage" and "Statistik" differ strongly and colours are used in different ways. His guiding sentence: "das design unterstützt und gibt, statt auf sich zu ziehen."

The design is settled in `docs/design-prototype.html`. This change brings it into the app. It is done when one design language is consistent in the whole app, on all screens (the product owner's criterion, 2026-12-15).

## What Changes

One design language for all screens, named "Leitfarbe": colour belongs to the training day.

- The day colour appears in exactly three forms. A rail at the left edge means: this belongs to that day. A cell means: trained on that date. A filled area means: this is the thing to do now, and there is at most one per screen (start, resume, save, or the running pause).
- Everything else is neutral. Active states (tab, filter, focused field, selected plan) are light instead of lime. The background has no colour of its own.
- Green and red stand only in the statistics for the direction of a value. The same red marks attention: the pause is over, something gets deleted.
- Dashed stays the sign for "not logged" alone. A superset is a bracket everywhere. Adding is a row with a plus and a word everywhere. There is one icon set, no icons on buttons and no emojis.
- The app asks before it acts only where something is lost. The question has two equally heavy answers, and only the word is red.
- A sheet that belongs to a training day carries the rail of that day and its main action takes the day colour. A sheet without a day is neutral. A sheet that opens from another sheet has the way back in its title.
- Two colours of the pool change their tone, so that every day colour stays clearly apart from the red for attention. A day stores its place in the pool, not the tone, so no data changes.

What the screens show:

- Start: the next training with its exercises, the week strip and one main action, in four states (ready, training paused, trained today, no plan). Volume, trend, the button "Alle Tage" and the hint on days not trained are gone. "Zuletzt vor n Tagen" stays. "Aktive Erholung" is a quiet line under the main action.
- Tage: every day shows its name and "vor n Tagen", and one day is marked "Empfohlen".
- Training: the pause rail is the one coloured area while a pause runs, and it is red when the pause is over. "Training beenden" is neutral. The word next to it is "Verwerfen" instead of "Abbrechen".
- Finish: the same layout as Start, three figures and no emoji. Below the figures it lists the new maximum weights of this training.
- Statistik: the layout stays. Every exercise row carries the rail of its day, a trend is a number without a pill, and Konsistenz shows its figures in one bar above the heatmap.
- Plan: the title is "Plan". Days and exercises are added through a row.

Places where the behaviour changes:

- Editing an exercise in the plan: a tap on the row opens the sheet "Übung bearbeiten", which also holds "Entfernen". Pencil and cross on the row are gone. One tap to edit, as before.
- Removing an exercise from a day: it is gone at once and a message offers "Rückgängig", instead of a question before. Two taps, as before (before: cross, then confirm; after: row, then "Entfernen"). The exercise and its history stay, as before.
- Adding an exercise to a day or to a superset: the list of exercises opens with a search. A tap on a row adds it at once. "Neue Übung" is the first row of that list.
- An exercise that lies in several days: the sheet "Übung bearbeiten" says so. The mark in the plan row is gone. When its training values change, the app asks whether the change counts for all days or only here, as before.
- Deleting a training day: it moves from the day header into the sheet "Tag bearbeiten". This is what LL-94 "Tag löschen aus dem Tag-Kopf nehmen" asks for.
- Adding a past day ("Tag nachtragen"): one step instead of two. The sheet shows the training days at once, a tap on one opens its training for that date. "Aktive Erholung" is the quiet line below them. A training for a past day: 2 taps to reach it instead of 3 (before: empty cell, "Training nachtragen", the day; after: empty cell, the day). "Aktive Erholung" for a past day: 2 taps, as before. The product owner's reason (2026-12-15): "spare mir gerne den einen tap".
- "Aktive Erholung" on Start: it is logged at once and the message offers "Rückgängig", instead of the question "Aktive Erholung loggen?" before. One tap instead of two. Until now an entry could not be taken back at all. Afterwards Start says "Aktive Erholung heute geloggt". The product owner (2026-12-15): "sofort loggen, brauchen dann allerdings auch weg zum rückgängig machen".
- "Aktive Erholung" for a past day: the message offers "Rückgängig" as well. The product owner (2026-12-15): "bitte dort denselben weg zurück einbauen".
- Target reps of an exercise: two number fields as today, "von" and an optional "bis". They take digits only, and "bis" has to be greater than "von". While it is not, saving is not available and the sheet says why, instead of a message after the tap. The product owner (2026-12-15): "nur zahlen sind als eingabe erlaubt und korrekt bis muss größer sein als von".
- Finish after a training that was added for a past day: it shows no duration, because none was measured. Today it shows "0m".
- "Neue Übung" and "Neuer Tag": the main action is not available until the required fields are filled, instead of a message after the tap ("Name ist Pflichtfeld", "Bitte Name eingeben"). The required fields stay as they are: name, sets and target reps for an exercise, the name for a day.

Logging sets during a training is not changed: the same fields, the same taps.

### Non-goals

- Different design languages, or one design language applied differently from screen to screen (the product owner, 2026-12-15).
- New functions. Apart from the places listed above, every screen does what it does today.
- Any change to stored data. There is no migration.
- The final barbell icon. The product owner designs it, the placeholder stays.
- Safari specifics. They stay with the manual test on the iPhone.

## Capabilities

### New Capabilities

- `design-language`: the rules that hold on every screen: where the day colour appears and in which form, what marks the one main action, how active states, attention and "not logged" look, how adding looks, and when the app asks before it acts.
- `start-screen`: what Start shows and offers in each of its states, including logging "Aktive Erholung" for today.
- `day-overview`: what the Tage tab shows for each training day and which day it recommends.
- `workout-finish`: leaving a training (finish or discard) and what the finish screen shows.
- `backlog-entry`: adding a training or "Aktive Erholung" for a past day.
- `plan-exercise-editing`: editing, removing and adding the exercises of a training day in the Plan tab, including an exercise that lies in several days.
- `training-day-editing`: creating, renaming and deleting a training day in the Plan tab.
- `statistics-display`: what the statistics screens show for an exercise, a trend and the consistency.

### Modified Capabilities

- `training-day-order`: the requirement "Statistics follow the new order" stays as it is. Its scenario "Konsistenz values stay the same" names "the tiles" of the Konsistenz screen. With this change the figures stand in one bar, so the wording of that scenario changes.

## Impact

- `index.html`: the styles (tokens and the block `DESIGN-EBENE 2026`), the markup of all screens and sheets, and the functions that render them. `DAY_PALETTE`: two tones change, the places in the pool stay.
- Stored data: unchanged. The key stays `tvrd_db`, `migrateDB` is not touched.
- Sheets the prototype does not draw separately follow the drawn ones: the question for a superset that lies in several days and the text for an exercise that lies in several plans follow the sheet for an exercise in several days.
- Existing tests: the tests of `training-day-order`, `training-day-color` and `training-day-limit` reach the Plan tab, the day header and "Tag löschen" through markup that changes. They have to follow the new markup and the new way to delete a day, with the same scenarios.
- New tests: one file per new capability in `tests/`.
- The press-and-hold gestures in the Plan tab (reordering days, selecting exercises for a superset) live in the markup that changes and have to keep working.
- Story map: every card has to be checked.
- README: the screenshots and the header video show the old design. They have to be checked, the file names stay identical.
- Jira: LL-94 "Tag löschen aus dem Tag-Kopf nehmen" is covered by this change.
