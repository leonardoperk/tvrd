# Proposal

## Why

LL-97 "Trainingstag kopieren": a training day that resembles one that already exists has to be built from nothing, exercise by exercise. The product owner's statement (2026-12-16): "As a tvrd user, I want to duplicate a training day when needed so I do not have to re-enter everything." A whole plan can already be copied, a single day cannot.

## What Changes

- In the Plan tab a training day can be duplicated. The sheet "Tag bearbeiten" gets the action "Duplizieren" between "Tag löschen" and "Speichern".
- "Duplizieren" opens a second sheet, "Tag duplizieren". Its field "Name des Tages" is filled in with the name of the source and a number at the end, and can be changed before the copy exists. The main action "Duplizieren" creates the copy, with the message "Tag dupliziert".
- The suggested number is the smallest free one from 2 up. A number the source already carries is counted on, not doubled: "Push" gives "Push 2", "Push 2" gives "Push 3".
- The copy lands at the end of the day list, closed, with the exercises and supersets of its source in the same order.
- The copy is a day of its own, like a day added by hand: it gets a colour that is free in its plan, it has no workouts of its own, and it takes its place in the rotation of suggested days. Its exercises are the same modules as in the source, with their history.
- **BREAKING** Within a plan every day name is unique. This holds for "Neuer Tag", "Tag bearbeiten" and "Tag duplizieren". Until now two days of a plan could have the same name. Upper and lower case make no new name, spaces around a name do not count. The same name in another plan stays possible.
- While a typed name is taken, the main action of the sheet is not available and the line "Diesen Namen gibt es im Plan schon." shows below the field.
- In a plan with 7 days the sheet "Tag bearbeiten" offers no "Duplizieren", like the Plan tab offers no row "Tag".
- The day of a paused training has no pencil, so it cannot be duplicated either. The other days can.
- Days saved before this change keep their names. Nothing is migrated.

### Non-goals

- Duplicating a day anywhere other than the Plan tab (product owner, 2026-12-16: "make days duplicatable anywhere else other than plan view").
- Duplicating a day into another plan. The copy lands in the plan it was made in.
- Unique names for plans or for exercises.
- Any change to how a plan is copied. A copied plan keeps the day names of its source, they lie in another plan.

## Capabilities

### New Capabilities

- `training-day-duplicate`: duplicating a training day in the Plan tab: where the action sits, the name the copy is offered, what the copy takes over from its source and what makes it a day of its own.

### Modified Capabilities

- `training-day-editing`: new requirement that a day name is unique within its plan, for creating and renaming a day.
- `training-day-limit`: the limit of 7 days also holds for duplicating. A full plan offers no "Duplizieren".
- `training-day-color`: a duplicated day gets a free colour like a new day.

## Impact

- `index.html`: the sheet `modal-day` ("Neuer Tag", "Tag bearbeiten") and its checks, a new sheet state "Tag duplizieren", the function that adds a day, `renderPlan`.
- `docs/design-prototype.html`: the settled design (variant B with 2a and 3b, product owner 2026-12-16) is already in it.
- Stored data: the shape does not change. A copy is a day object like any other. No migration.
- Tests: new `tests/training-day-duplicate.spec.js`, new tests in `tests/training-day-editing.spec.js`, `tests/training-day-limit.spec.js` and `tests/training-day-color.spec.js`.
- Story map: the card "Copy / duplicate a training day" moves from idea to done.
- Logging is not touched. Duplicating a day takes 3 taps from the Plan tab: pencil, "Duplizieren", "Duplizieren".
