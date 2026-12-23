## MODIFIED Requirements

### Requirement: A new day needs a name
The control "+ Tag" in the segment bar SHALL open the sheet "Neuer Tag" with the field "Name des Tages". "Hinzufügen" SHALL NOT be available while the name is empty or consists of spaces only. A new day SHALL be added at the end of the plan, opened immediately and without exercises, with the message "Tag hinzugefügt".

#### Scenario: Hinzufügen waits for a name
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user taps "+ Tag" in the segment bar
- **THEN** the sheet "Neuer Tag" shows the empty field "Name des Tages"
- **AND** "Hinzufügen" is not available

#### Scenario: Spaces are no name
- **GIVEN** the sheet "Neuer Tag" is open
- **WHEN** the user types three spaces into "Name des Tages"
- **THEN** "Hinzufügen" is not available

#### Scenario: New day is added at the end
- **GIVEN** the active plan has the days A, B, C and the sheet "Neuer Tag" is open
- **WHEN** the user types "D" and taps "Hinzufügen"
- **THEN** the segment bar shows 4 segments with segment 4 active
- **AND** day D is open and shows "Noch keine Übungen"
- **AND** the message "Tag hinzugefügt" appears

### Requirement: A day is deleted from its sheet
The header of the open day SHALL offer no control to delete the day and no fold arrow. "Tag löschen" SHALL sit in the sheet "Tag bearbeiten". It SHALL ask "Tag löschen?" with the text that the day and all its exercises are removed, and the answers "Abbrechen" and "Löschen". Only "Löschen" SHALL delete the day.

#### Scenario: Day header offers no delete
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the Plan tab
- **THEN** the header of the open day shows the pencil
- **AND** it shows no fold arrow and no control to delete the day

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
While a training is paused, the header of the day being trained SHALL NOT offer the pencil, so the day can neither be renamed nor deleted. The other days SHALL stay editable when selected.

#### Scenario: Day of the paused training has no pencil
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user opens the Plan tab
- **THEN** day B is open, shows no pencil and shows "Im laufenden Training, danach wieder bearbeitbar"
- **AND** tapping segment 1 (day A) or segment 3 (day C) shows the pencil

#### Scenario: Pencil returns after the training
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user continues the training, finishes it and opens day B in the Plan tab
- **THEN** the header of B shows the pencil
