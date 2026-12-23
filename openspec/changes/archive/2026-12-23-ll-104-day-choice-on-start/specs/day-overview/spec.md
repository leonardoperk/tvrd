# Spec Delta

## ADDED Requirements

### Requirement: The days open from the name on Start
Start SHALL show an arrow down at the name of its day. A tap on the name SHALL open the sheet "Tag wählen" with all days of the active plan in plan order. The day that Start shows SHALL be marked as the current one in a neutral way. In a plan with a single day the name SHALL carry no arrow and a tap on it SHALL do nothing.

#### Scenario: Tap on the name opens the days
- **GIVEN** the active plan has the days A, B, C and Start shows B
- **WHEN** the user taps the name "B"
- **THEN** the sheet "Tag wählen" shows the rows A, B, C in this order
- **AND** the row of B is marked as the current one

#### Scenario: Seven days fit without scrolling
- **GIVEN** the active plan has the days A, B, C, D, E, F, G
- **WHEN** the user opens "Tag wählen"
- **THEN** all seven rows are in view without scrolling

#### Scenario: Plan with a single day offers no choice
- **GIVEN** the active plan has only the day A
- **WHEN** the user opens Start and taps the name "A"
- **THEN** the name carries no arrow
- **AND** no sheet opens

### Requirement: The days close without a choice
Pulling the sheet "Tag wählen" down SHALL close it, wherever on the sheet the finger starts, and so SHALL a tap beside it. Start SHALL then show the same day as before. A quick pull SHALL close it as well, also when it is short. A short and slow pull SHALL let the sheet spring back.

#### Scenario: Pulling down closes the sheet
- **GIVEN** Start shows B and "Tag wählen" is open
- **WHEN** the user puts the finger on the row of C and pulls the sheet far down
- **THEN** the sheet closes
- **AND** Start still shows B

#### Scenario: Short pull springs back
- **GIVEN** "Tag wählen" is open
- **WHEN** the user slowly pulls the sheet down a little and lets go
- **THEN** the sheet is open at its place and no day was chosen

#### Scenario: Quick short pull closes the sheet
- **GIVEN** Start shows B and "Tag wählen" is open
- **WHEN** the user flicks the sheet down a short way
- **THEN** the sheet closes
- **AND** Start still shows B

#### Scenario: Tap beside the sheet closes it
- **GIVEN** Start shows B and "Tag wählen" is open
- **WHEN** the user taps beside the sheet
- **THEN** the sheet closes
- **AND** Start still shows B

### Requirement: A tap on a day shows it on Start
A tap on a day in "Tag wählen" SHALL close the sheet and show that day on Start in the same way as the suggested one: name, colour, when it was last trained, exercises and "Training starten". It SHALL NOT start a training and SHALL NOT open another screen. Choosing the suggested day SHALL lead back to it.

#### Scenario: Chosen day shows on Start
- **GIVEN** the active plan has the days A, B, C, B is suggested, and C was last trained 4 days ago and has the exercise Z with 3 sets of 8-10
- **WHEN** the user opens "Tag wählen" and taps C
- **THEN** the sheet closes and Start shows "C", "Zuletzt vor 4 Tagen" and Z with "3×8-10"
- **AND** "Training starten" is filled with the colour of C
- **AND** no training is open

#### Scenario: Training starten starts the chosen day
- **GIVEN** B is suggested and the user has chosen C
- **WHEN** the user taps "Training starten"
- **THEN** a training of C opens with the values of the last training of C

#### Scenario: Chosen day without a training says Erstes Mal
- **GIVEN** B is suggested and C was never trained
- **WHEN** the user chooses C
- **THEN** Start shows "C" and "Erstes Mal"

#### Scenario: Empfohlen stays on the suggested day after a choice
- **GIVEN** B is suggested and the user has chosen C
- **WHEN** the user opens "Tag wählen" again
- **THEN** the row of B shows "Empfohlen"
- **AND** the row of C is marked as the current one

#### Scenario: Choosing the suggested day leads back
- **GIVEN** B is suggested and the user has chosen C
- **WHEN** the user opens "Tag wählen" and taps B
- **THEN** Start shows "B"

### Requirement: A choice lasts until a training is finished
The chosen day SHALL stay on Start until a training is finished, the calendar day is over or the app starts anew. Then Start SHALL show the suggested day again. Discarding a training and changing the tab SHALL NOT end the choice.

#### Scenario: Finished training ends the choice
- **GIVEN** the active plan has the days A, B, C, B is suggested and the user has chosen C
- **WHEN** the user finishes a training of C and returns to Start
- **THEN** Start shows "A", the day after C
- **AND** the line "Heute trainiert: C"

#### Scenario: Discarded training keeps the choice
- **GIVEN** B is suggested, the user has chosen C and a training of C is open
- **WHEN** the user discards the training
- **THEN** Start shows "C"

#### Scenario: Choice stays when the tab changes
- **GIVEN** B is suggested and the user has chosen C
- **WHEN** the user opens the Statistik tab and then the tab "Start"
- **THEN** Start shows "C"

#### Scenario: Choice ends with the day
- **GIVEN** B is suggested, the user chose C yesterday and left the app in the background
- **WHEN** the user brings the app back today
- **THEN** Start shows "B"

#### Scenario: Choice ends when the app starts anew
- **GIVEN** B is suggested and the user has chosen C
- **WHEN** the app is closed and opened again
- **THEN** Start shows "B"

### Requirement: A choice belongs to the active plan
When the chosen day is deleted or another plan becomes active, Start SHALL show the suggested day again.

#### Scenario: Deleting the chosen day ends the choice
- **GIVEN** the active plan has the days A, B, C, B is suggested and the user has chosen C
- **WHEN** the user deletes C in the Plan tab and opens Start
- **THEN** Start shows "B"

#### Scenario: Another plan ends the choice
- **GIVEN** the plan P is active, the user has chosen its day C, and the plan Q suggests its day K
- **WHEN** the user makes Q active, then P again, and opens Start
- **THEN** Start shows the suggested day of P

### Requirement: The days have no tab of their own
The tab bar SHALL offer exactly three tabs: "Start", "Statistik" and "Plan".

#### Scenario: Tab bar has three tabs
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user opens the app
- **THEN** the tab bar shows "Start", "Statistik" and "Plan" in this order and no other tab

## MODIFIED Requirements

### Requirement: A day row shows the name and when the day was last trained
In the sheet "Tag wählen" every training day of the active plan SHALL be one row with the rail of the day, its name and when it was last trained, counted in calendar days: "heute", "gestern", "vorgestern" or "vor n Tagen". A day that was never trained SHALL show "Noch kein Training". The row SHALL NOT show a volume, a trend, a duration or a timeline.

#### Scenario: Day rows say when the day was last trained
- **GIVEN** the active plan has the days A, B, C, and A was last trained 6 days ago, B yesterday and C 2 days ago
- **WHEN** the user opens "Tag wählen"
- **THEN** the row of A shows "vor 6 Tagen"
- **AND** the row of B shows "gestern"
- **AND** the row of C shows "vorgestern"

#### Scenario: Day trained today says heute
- **GIVEN** the active plan has the days A, B, C and the user finished a training of A today
- **WHEN** the user opens "Tag wählen"
- **THEN** the row of A shows "heute"

#### Scenario: Day without a training says so
- **GIVEN** the active plan has the days A, B, C and C was never trained
- **WHEN** the user opens "Tag wählen"
- **THEN** the row of C shows "Noch kein Training"

#### Scenario: Day row shows no volume, no trend and no duration
- **GIVEN** the active plan has the days A and B, and A has two trainings, the last one with 2.898 kg in 77 minutes
- **WHEN** the user opens "Tag wählen"
- **THEN** the row of A shows neither a volume nor a trend nor a duration
- **AND** it shows no timeline

### Requirement: The day to train next is marked
The sheet "Tag wählen" SHALL mark exactly one day with "Empfohlen": the suggested day, which Start shows as the next training as long as no other day is chosen.

#### Scenario: The day Start shows is marked Empfohlen
- **GIVEN** the active plan has the days A, B, C, no day was chosen and Start shows B as the next training
- **WHEN** the user opens "Tag wählen"
- **THEN** the row of B shows "Empfohlen"
- **AND** the rows of A and C do not

## REMOVED Requirements

### Requirement: A day card shows a 14-day timeline of its trainings
**Reason**: Product owner (2026-12-23): "zeitachse weglassen bitte". He never opened Tage for the timeline ("nein überhaupt nicht"), and without it seven days fit in the sheet without scrolling.
**Migration**: None. No stored data belongs to the timeline. When a day was trained stays visible in "Konsistenz".
