# training-day-editing Specification

## Purpose

Creating, renaming and deleting a training day in the Plan tab.

## Requirements

### Requirement: A new day needs a name
The row "Tag" SHALL open the sheet "Neuer Tag" with the field "Name des Tages". "Hinzufügen" SHALL NOT be available while the name is empty or consists of spaces only. A new day SHALL be added at the end of the plan, closed and without exercises, with the message "Tag hinzugefügt".

#### Scenario: Hinzufügen waits for a name
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user taps the row "Tag"
- **THEN** the sheet "Neuer Tag" shows the empty field "Name des Tages"
- **AND** "Hinzufügen" is not available

#### Scenario: Spaces are no name
- **GIVEN** the sheet "Neuer Tag" is open
- **WHEN** the user types three spaces into "Name des Tages"
- **THEN** "Hinzufügen" is not available

#### Scenario: New day is added at the end
- **GIVEN** the active plan has the days A, B, C and the sheet "Neuer Tag" is open
- **WHEN** the user types "D" and taps "Hinzufügen"
- **THEN** the plan shows the days A, B, C, D and D shows "Noch keine Übungen"
- **AND** the message "Tag hinzugefügt" appears

### Requirement: A day is renamed in its sheet
The pencil in the header of a day SHALL open the sheet "Tag bearbeiten" with the name of the day. "Speichern" SHALL give the day the new name. "Speichern" SHALL NOT be available while the name is empty or consists of spaces only.

#### Scenario: Speichern renames the day
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag bearbeiten" of B is open
- **WHEN** the user changes the name to "B2" and taps "Speichern"
- **THEN** the plan shows the days A, B2, C

#### Scenario: Empty name cannot be saved
- **GIVEN** the sheet "Tag bearbeiten" of B is open
- **WHEN** the user empties the field "Name des Tages"
- **THEN** "Speichern" is not available
- **AND** after closing the sheet the day is still named B

### Requirement: A day is deleted from its sheet
The header of a day SHALL offer no control to delete the day. "Tag löschen" SHALL sit in the sheet "Tag bearbeiten". It SHALL ask "Tag löschen?" with the text that the day and all its exercises are removed, and the answers "Abbrechen" and "Löschen". Only "Löschen" SHALL delete the day.

#### Scenario: Day header offers no delete
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the Plan tab
- **THEN** the headers of A, B, C show the pencil and the arrow to open the day
- **AND** no control to delete the day

#### Scenario: Tag löschen asks first
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag bearbeiten" of B is open
- **WHEN** the user taps "Tag löschen"
- **THEN** the question "Tag löschen?" appears with the text "„B" und alle zugehörigen Übungen werden entfernt."
- **AND** it offers "Abbrechen" and "Löschen"
- **AND** the plan still shows the days A, B, C

#### Scenario: Löschen removes the day
- **GIVEN** the active plan has the days A, B, C and the question "Tag löschen?" shows for B
- **WHEN** the user taps "Löschen"
- **THEN** the plan shows the days A, C

#### Scenario: Abbrechen keeps the day
- **GIVEN** the active plan has the days A, B, C and the question "Tag löschen?" shows for B
- **WHEN** the user taps "Abbrechen"
- **THEN** the plan shows the days A, B, C

### Requirement: The day of a paused training cannot be edited or deleted
While a training is paused, the header of the day being trained SHALL NOT offer the pencil, so the day can neither be renamed nor deleted. The other days SHALL stay editable.

#### Scenario: Day of the paused training has no pencil
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user opens the Plan tab
- **THEN** the header of B shows no pencil and the text "Im laufenden Training, danach wieder bearbeitbar"
- **AND** the headers of A and C show the pencil

#### Scenario: Pencil returns after the training
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user continues the training, finishes it and opens the Plan tab
- **THEN** the header of B shows the pencil
