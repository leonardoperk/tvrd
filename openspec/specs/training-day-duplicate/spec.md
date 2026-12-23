# training-day-duplicate Specification

## Purpose

Duplicating a training day in the Plan tab: where the action sits, which name the copy is offered, what the copy takes over from its source and what makes it a day of its own.

## Requirements

### Requirement: Tag bearbeiten offers Duplizieren
The sheet "Tag bearbeiten" SHALL offer "Duplizieren" between "Tag löschen" and "Speichern". "Duplizieren" SHALL open the sheet "Tag duplizieren" with the field "Name des Tages" and the main action "Duplizieren". Opening that sheet SHALL NOT add a day. Only its main action does. A name changed in "Tag bearbeiten" and not saved SHALL stay unsaved.

#### Scenario: Tag bearbeiten offers Duplizieren
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user taps the pencil in the header of B
- **THEN** the sheet "Tag bearbeiten" offers "Tag löschen", "Duplizieren" and "Speichern"

#### Scenario: Duplizieren opens the sheet Tag duplizieren
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag bearbeiten" of B is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the sheet "Tag duplizieren" shows the field "Name des Tages" and the main action "Duplizieren"
- **AND** the plan still has the days A, B, C

#### Scenario: Unsaved name stays unsaved
- **GIVEN** the active plan has the days A, B, C, and in the sheet "Tag bearbeiten" of B the user changed the name to "X" without tapping "Speichern"
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "B 2"
- **AND** after closing the sheet the plan shows the days A, B, C

#### Scenario: Closing the sheet adds no day
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of B is open
- **WHEN** the user closes the sheet without tapping its main action
- **THEN** the plan shows the days A, B, C

### Requirement: The copy lands at the end of the plan
The main action "Duplizieren" SHALL add the copy at the end of the plan, opened immediately, under the name in the field "Name des Tages", with the message "Tag dupliziert". The copy SHALL contain the exercises and supersets of its source in the same order. The source SHALL stay as it is.

#### Scenario: Duplizieren adds the copy at the end
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of A is open with the name "A 2"
- **WHEN** the user taps "Duplizieren"
- **THEN** the segment bar shows 4 segments with segment 4 active
- **AND** "A 2" is open on the card
- **AND** the message "Tag dupliziert" appears

#### Scenario: Copy contains the exercises of its source
- **GIVEN** day A has the exercises X and Y and a superset of Z and W, in this order
- **WHEN** the user duplicates A as "A 2"
- **THEN** "A 2" is open and shows X, Y and the superset of Z and W, in this order
- **AND** tapping segment 1 shows that A still has X, Y and the superset of Z and W

#### Scenario: Name can be changed before duplicating
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of A is open with the name "A 2"
- **WHEN** the user changes the name to "D" and taps "Duplizieren"
- **THEN** the segment bar shows 4 segments with segment 4 active and day D is open

### Requirement: The copy is offered a name with a number
The sheet "Tag duplizieren" SHALL open with the field "Name des Tages" filled in: the name of the source and a number, separated by a space. The number SHALL be the smallest one from 2 up that gives a name no day of the plan has. A number at the end of the source name, set off by a space, SHALL be counted on, not followed by a second number.

#### Scenario: First copy is offered the number 2
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag bearbeiten" of B is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "B 2"

#### Scenario: Next copy is offered the next free number
- **GIVEN** the active plan has the days "B", "B 2", "C" and the sheet "Tag bearbeiten" of "B" is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "B 3"

#### Scenario: Copy of a numbered day counts on
- **GIVEN** the active plan has the days "B", "B 2", "C" and the sheet "Tag bearbeiten" of "B 2" is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "B 3"

#### Scenario: A free number is offered again
- **GIVEN** the active plan has the days "B", "B 3", "C" and the sheet "Tag bearbeiten" of "B" is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "B 2"

#### Scenario: Day named with a number counts from its base
- **GIVEN** the active plan has the days "Tag 1", "Tag 2", "Tag 3" and the sheet "Tag bearbeiten" of "Tag 1" is open
- **WHEN** the user taps "Duplizieren"
- **THEN** the field "Name des Tages" shows "Tag 4"

### Requirement: The copy needs a free name
The main action "Duplizieren" SHALL NOT be available while the name is empty, consists of spaces only or is taken by a day of the plan, the source included. While the name is taken, the line "Diesen Namen gibt es im Plan schon." SHALL show below the field.

#### Scenario: Empty name cannot be duplicated
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of B is open
- **WHEN** the user empties the field "Name des Tages"
- **THEN** "Duplizieren" is not available
- **AND** the line "Diesen Namen gibt es im Plan schon." does not show

#### Scenario: Taken name cannot be duplicated
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of B is open
- **WHEN** the user changes the name to "C"
- **THEN** "Duplizieren" is not available
- **AND** the line "Diesen Namen gibt es im Plan schon." shows below the field

#### Scenario: Name of the source is taken
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of B is open
- **WHEN** the user changes the name to "B"
- **THEN** "Duplizieren" is not available
- **AND** the line "Diesen Namen gibt es im Plan schon." shows below the field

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

### Requirement: Duplicating while a training is paused
While a training is paused, the day being trained SHALL NOT be duplicable: its header offers no pencil. The other days SHALL stay duplicable when selected. Duplicating a day SHALL NOT change the paused training.

#### Scenario: Day of the paused training cannot be duplicated
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user opens the Plan tab
- **THEN** day B is open and its header shows no pencil
- **AND** tapping segment 1 (day A) and tapping its pencil opens "Tag bearbeiten" with "Duplizieren"

#### Scenario: Another day can be duplicated while a training is paused
- **GIVEN** the active plan has the days A, B, C and a training of B is paused with two logged sets
- **WHEN** the user opens day A, duplicates A as "A 2" and returns to the training
- **THEN** the plan has the days A, B, C, A 2
- **AND** the training shows the same exercises and the same two logged sets
