# design-language Specification

## Purpose

One design language holds on every screen: colour belongs to the training day and everything else is neutral, so the design supports the user instead of drawing attention to itself.

## Requirements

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

### Requirement: The running pause is the coloured area of a training
During a training the pause control of an exercise SHALL be the one area in the day's colour while its pause runs. "Training beenden" SHALL NOT be filled.

#### Scenario: Running pause carries the day colour
- **GIVEN** a training of day A is open and no pause runs
- **WHEN** the user starts the pause at the first exercise
- **THEN** the pause control of the first exercise is filled with the colour of A
- **AND** the pause display in the header of the training is neutral, in no day colour
- **AND** "Training beenden" is not filled

#### Scenario: Training without a running pause has no filled area
- **GIVEN** a training of day A is open and no pause runs
- **WHEN** the user looks at the training
- **THEN** no control of the training is filled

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

### Requirement: Red means attention
Red SHALL appear only where the user has to pay attention: a pause that is over, the word of an action that deletes or discards, and a falling value in the statistics. An action that deletes or discards SHALL be a red word, never a filled red button. An action that loses nothing SHALL NOT be red.

#### Scenario: Pause that is over turns red
- **GIVEN** a training of day A is open and the pause of the first exercise runs
- **WHEN** the pause time is over
- **THEN** the pause control of the first exercise is red and no longer in the colour of A
- **AND** the pause display in the header of the training is red

#### Scenario: Deleting is a red word
- **GIVEN** the user has opened the sheet "Tag bearbeiten" of day A
- **WHEN** the user looks at the sheet
- **THEN** "Tag löschen" is a red word without a filled area

#### Scenario: Dissolving a superset is not red
- **GIVEN** day A has a superset of the exercises X and Y
- **WHEN** the user opens "Superset bearbeiten"
- **THEN** "Auflösen" is not red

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

### Requirement: The app asks only where something is lost
Before an action that deletes something or loses entries, the app SHALL ask. The question SHALL offer two answers of equal weight, and only the word of the answer that deletes or discards SHALL be red. Where an action can be taken back, the app SHALL NOT ask and SHALL offer "Rückgängig" instead.

#### Scenario: Deleting a plan asks with two equal answers
- **GIVEN** the plans P and Q exist and P is active
- **WHEN** the user chooses to delete Q
- **THEN** a question appears with two answers of the same size
- **AND** only the word of the answer that deletes is red

#### Scenario: Removing an exercise does not ask
- **GIVEN** day A has the exercises X and Y
- **WHEN** the user removes X through "Entfernen"
- **THEN** no question appears
- **AND** a message offers "Rückgängig"

### Requirement: A sheet opened from a sheet leads back
A sheet that was opened from another sheet SHALL show the way back in its title. Going back SHALL show the sheet the user came from.

#### Scenario: Neue Übung leads back to the list of exercises
- **GIVEN** the user has opened "Übung hinzufügen" for day A and tapped "Neue Übung"
- **WHEN** the user taps the way back in the title
- **THEN** the sheet "Übung hinzufügen" shows again

#### Scenario: Neuer Plan leads back to the plan list
- **GIVEN** the user has opened the plan list and tapped the row "Plan"
- **WHEN** the user taps the way back in the title
- **THEN** the plan list shows again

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

### Requirement: Texts carry no emojis and no decoration
Texts of the app SHALL contain no emojis, no check marks and no arrows as decoration. A button SHALL show a word and no icon. A message SHALL carry a sign only where the sign says something its words do not: the backup reminder carries a dot, because nobody asked for it, and an arrow, because a tap on it leads somewhere. A message that answers an action of the user SHALL carry no sign.

#### Scenario: Finish screen shows no emoji
- **GIVEN** a training of day A is open with logged sets
- **WHEN** the user finishes the training
- **THEN** the finish screen shows no emoji

#### Scenario: Messages carry no check mark
- **GIVEN** the week strip on Start has an empty cell for a past date
- **WHEN** the user adds "Aktive Erholung" for that date
- **THEN** the message reads "Aktive Erholung nachgetragen" and shows no check mark

#### Scenario: Message after the backup reminder carries no dot and no arrow
- **GIVEN** the active plan has the days A, B, C, today has no entry, and the message "Backup fällig" stood on Start for its 3 seconds and has gone away
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the message reads "Aktive Erholung geloggt" with "Rückgängig"
- **AND** it shows no dot and no arrow

### Requirement: A name that opens a choice carries an arrow down
The name of the plan in the Plan tab and the name of the day on Start SHALL carry an arrow down while a tap on them opens a choice. This is the one exception to the rule that a button shows a word and no icon.

#### Scenario: Names that open a choice carry an arrow down
- **GIVEN** the active plan P has the days A, B, C and Start shows B
- **WHEN** the user looks at Start and then at the Plan tab
- **THEN** the name "B" on Start and the name "P" in the Plan tab each carry an arrow down
