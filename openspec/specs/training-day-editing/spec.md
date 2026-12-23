# training-day-editing Specification

## Purpose

Creating, renaming and deleting a training day in the Plan tab.

## Requirements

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

### Requirement: A day name is unique within its plan
Within a plan no two days SHALL have the same name. Upper and lower case SHALL NOT make a new name, and spaces around a name SHALL NOT count. While the typed name is taken by another day of the plan, the main action of "Neuer Tag" and of "Tag bearbeiten" SHALL NOT be available and the line "Diesen Namen gibt es im Plan schon." SHALL show below the field. The same name in another plan SHALL be allowed.

#### Scenario: Taken name cannot be added
- **GIVEN** the active plan has the days A, B, C and the sheet "Neuer Tag" is open
- **WHEN** the user types "B"
- **THEN** "Hinzufügen" is not available
- **AND** the line "Diesen Namen gibt es im Plan schon." shows below the field

#### Scenario: Line disappears when the name is free
- **GIVEN** the active plan has the days A, B, C, and in the sheet "Neuer Tag" the user typed "B"
- **WHEN** the user changes the name to "B2"
- **THEN** the line "Diesen Namen gibt es im Plan schon." is gone
- **AND** "Hinzufügen" is available

#### Scenario: Empty name shows no line
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the sheet "Neuer Tag"
- **THEN** the line "Diesen Namen gibt es im Plan schon." does not show

#### Scenario: Upper and lower case make no new name
- **GIVEN** the active plan has the days "Beine", "Push", "Pull" and the sheet "Neuer Tag" is open
- **WHEN** the user types "beine"
- **THEN** "Hinzufügen" is not available
- **AND** the line "Diesen Namen gibt es im Plan schon." shows below the field

#### Scenario: Spaces around a name do not count
- **GIVEN** the active plan has the days "Beine", "Push", "Pull" and the sheet "Neuer Tag" is open
- **WHEN** the user types "Beine" followed by a space
- **THEN** "Hinzufügen" is not available

#### Scenario: Taken name cannot be saved
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag bearbeiten" of B is open
- **WHEN** the user changes the name to "C"
- **THEN** "Speichern" is not available and the line "Diesen Namen gibt es im Plan schon." shows below the field
- **AND** after closing the sheet the day is still named B

#### Scenario: A day is not in the way of its own name
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the sheet "Tag bearbeiten" of B
- **THEN** "Speichern" is available
- **AND** the line "Diesen Namen gibt es im Plan schon." does not show

#### Scenario: A day can change the case of its own name
- **GIVEN** the active plan has the days "beine", "Push", "Pull" and the sheet "Tag bearbeiten" of "beine" is open
- **WHEN** the user changes the name to "Beine" and taps "Speichern"
- **THEN** the plan shows the days "Beine", "Push", "Pull"

#### Scenario: Same name in another plan is allowed
- **GIVEN** plan P has the day B, the active plan Q has the days A, C and the sheet "Neuer Tag" is open
- **WHEN** the user types "B"
- **THEN** "Hinzufügen" is available
- **AND** the line "Diesen Namen gibt es im Plan schon." does not show

#### Scenario: Days saved before this change keep their names
- **GIVEN** data saved before this change with an active plan that has two days named "B" and a day named "C"
- **WHEN** the app is opened with this change
- **THEN** the Plan tab shows two days named "B" and the day "C"
