## MODIFIED Requirements

### Requirement: A rail marks what belongs to a training day
Whatever belongs to one training day SHALL carry a rail in that day's colour at its left edge: the day itself, an exercise of it, a training of it, and a sheet that was opened for it. An element inside something that already carries the rail SHALL NOT carry a second one. Something that belongs to no day SHALL carry no rail.

#### Scenario: Day rows carry their rail
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user opens the Tage tab
- **THEN** the rows of A, B, C each show a rail in the colours 1, 2, 3

#### Scenario: Open day carries one rail, its exercises none
- **GIVEN** the active plan has the day A with the exercises X and Y
- **WHEN** the user opens A in the Plan tab
- **THEN** the card of A shows one rail in the colour of A
- **AND** the rows of X and Y show no rail of their own

#### Scenario: Sheet of a day carries the rail of that day
- **GIVEN** the active plan has the day A with the exercise X
- **WHEN** the user taps the row of X in the Plan tab
- **THEN** the sheet "Übung bearbeiten" shows a rail in the colour of A

#### Scenario: Sheet without a day carries no rail
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user taps "+ Tag" in the segment bar of the Plan tab
- **THEN** the sheet "Neuer Tag" shows no rail

### Requirement: Active states are neutral
The state "active" or "selected" SHALL be shown in a neutral light tone: the selected tab, the active filter, the field being edited, the active plan in the plan list, the active day segment in the Plan tab, and exercises picked for a superset. It SHALL NOT use a day colour or an accent colour.

#### Scenario: Selected tab is neutral
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the Statistik tab
- **THEN** the tab "Statistik" is marked in the neutral light tone and in no day colour

#### Scenario: Active filter is neutral
- **GIVEN** the user has opened "Progression"
- **WHEN** the user taps the filter "Plus"
- **THEN** "Plus" is marked in the neutral light tone and in no day colour

#### Scenario: Active plan is marked neutral
- **GIVEN** the plans P and Q exist and P is active
- **WHEN** the user opens the plan list in the Plan tab
- **THEN** the row of P is marked in the neutral light tone and in no day colour

#### Scenario: Active day segment is neutral
- **GIVEN** the active plan has the days A, B, C and day B is open
- **WHEN** the user looks at the segment bar in the Plan tab
- **THEN** segment 2 is marked in the neutral light tone and not filled with the colour of B

### Requirement: Dashed means not logged
A dashed outline SHALL mark a set that is not logged. No other element SHALL be dashed.

#### Scenario: Only sets that are not logged are dashed
- **GIVEN** a training of day A is open, the exercise X has two logged sets and one set that is not logged
- **WHEN** the user looks at the training
- **THEN** the fields of the set that is not logged are dashed
- **AND** the fields of the two logged sets are not dashed

#### Scenario: Controls for adding are not dashed
- **GIVEN** the active plan has the day A
- **WHEN** the user opens A in the Plan tab
- **THEN** neither the row "Übung" nor the control "+ Tag" is dashed

### Requirement: Adding is a row with a plus and a word
Wherever the user can add something to a list, the control SHALL be a row of that list with a plus sign and one word. It SHALL NOT be a filled button. As the one exception, adding a training day in the Plan tab SHALL be an unfilled segment with a plus sign and "Tag" at the end of the horizontal segment bar.

#### Scenario: Plan tab adds exercises and days through rows
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens A in the Plan tab
- **THEN** the exercises of A end with a row that shows a plus and "Übung"
- **AND** the segment bar ends with an unfilled control that shows a plus and "Tag"

#### Scenario: Plan list adds a plan through a row
- **GIVEN** the plans P and Q exist
- **WHEN** the user opens the plan list in the Plan tab
- **THEN** the list ends with a row that shows a plus and "Plan"
