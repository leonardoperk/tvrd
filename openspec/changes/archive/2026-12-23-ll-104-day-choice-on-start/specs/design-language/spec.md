# Spec Delta

## ADDED Requirements

### Requirement: A name that opens a choice carries an arrow down
The name of the plan in the Plan tab and the name of the day on Start SHALL carry an arrow down while a tap on them opens a choice. This is the one exception to the rule that a button shows a word and no icon.

#### Scenario: Names that open a choice carry an arrow down
- **GIVEN** the active plan P has the days A, B, C and Start shows B
- **WHEN** the user looks at Start and then at the Plan tab
- **THEN** the name "B" on Start and the name "P" in the Plan tab each carry an arrow down

## MODIFIED Requirements

### Requirement: A rail marks what belongs to a training day
Whatever belongs to one training day SHALL carry a rail in that day's colour at its left edge: the day itself, an exercise of it, a training of it, and a sheet that was opened for it. An element inside something that already carries the rail SHALL NOT carry a second one. Something that belongs to no day SHALL carry no rail.

#### Scenario: Day rows carry their rail
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user opens "Tag wählen"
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

### Requirement: One filled main action per screen
A screen or sheet SHALL show at most one filled action: the thing to do now. Where the screen or sheet belongs to a training day, that action SHALL be filled with the day's colour. Where no day is involved, it SHALL be filled in a neutral light tone. Every other action SHALL be unfilled.

#### Scenario: Start fills its main action with the colour of the next day
- **GIVEN** the active plan has the days A, B, C and Start suggests B with the pool colour 2
- **WHEN** the user opens Start
- **THEN** "Training starten" is filled with the colour 2
- **AND** no other control on Start is filled

#### Scenario: Main action without a day is neutral
- **GIVEN** there is no plan
- **WHEN** the user opens Start
- **THEN** "Plan anlegen" is filled in the neutral light tone and in no day colour

#### Scenario: Main action of a sheet takes the colour of its day
- **GIVEN** the active plan has the day A with the exercise X
- **WHEN** the user taps the row of X in the Plan tab
- **THEN** "Speichern" in the sheet "Übung bearbeiten" is filled with the colour of A

#### Scenario: No screen shows two filled actions
- **GIVEN** the active plan has the days A, B, C with trainings in the last weeks
- **WHEN** the user opens in turn Start, "Tag wählen", a training of A, the finish screen, the Statistik tab, "Progression", "PRs", "Konsistenz" and the Plan tab
- **THEN** each of these screens shows at most one filled action

### Requirement: A superset is a bracket
Wherever exercises of a superset are listed, a bracket at their left SHALL join them: on Start, in the detail of a past training and in the Plan tab.

#### Scenario: Superset is bracketed on Start
- **GIVEN** Start suggests day A, and A has the exercise X and a superset of Y and Z
- **WHEN** the user opens Start
- **THEN** the rows of Y and Z are joined by a bracket
- **AND** the row of X has no bracket

#### Scenario: Superset is bracketed in the Plan tab
- **GIVEN** day A has the exercise X and a superset of Y and Z
- **WHEN** the user opens A in the Plan tab
- **THEN** the rows of Y and Z are joined by a bracket
- **AND** the row of X has no bracket
