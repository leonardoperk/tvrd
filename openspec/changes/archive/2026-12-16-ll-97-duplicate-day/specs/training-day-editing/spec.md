# Spec Delta

## ADDED Requirements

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
