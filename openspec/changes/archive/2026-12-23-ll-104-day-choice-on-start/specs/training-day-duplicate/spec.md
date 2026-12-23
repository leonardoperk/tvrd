# Spec Delta

## MODIFIED Requirements

### Requirement: The copy is a day of its own
A duplicated day SHALL behave like a day added by hand. It SHALL have no workouts of its own and take its place in the plan order. Changing, renaming, moving or deleting the copy SHALL NOT change its source. Its exercises SHALL be the same exercises as in the source, with their history.

#### Scenario: Copy has no workouts of its own
- **GIVEN** the active plan has the days A, B, C and A was trained yesterday
- **WHEN** the user duplicates A as "A 2" and opens "Tag wählen"
- **THEN** the row of "A 2" shows "Noch kein Training"

#### Scenario: Copy joins the rotation of suggested days
- **GIVEN** the active plan has the days A, B, C, the last workout was day C and the start screen suggests A
- **WHEN** the user duplicates B as "B 2"
- **THEN** the start screen suggests "B 2"

#### Scenario: Removing an exercise from the copy leaves the source unchanged
- **GIVEN** day A has the exercises X, Y and was duplicated as "A 2"
- **WHEN** the user removes X from "A 2"
- **THEN** A still shows X, Y

#### Scenario: Exercise in the copy is the exercise of the source
- **GIVEN** day A has the exercise X with 60 s pause and was duplicated as "A 2", and the sheet of X is open in "A 2"
- **WHEN** the user changes "Pause" to 90 and taps "Speichern"
- **THEN** the sheet "In mehreren Tagen oder Plänen" appears with the text "Diese Übung liegt in 2 Tagen. Soll die Änderung für alle gelten oder nur hier eine eigene Übung werden?"
