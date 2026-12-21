# day-overview Specification

## Purpose

The Tage tab lists the training days of the active plan, says when each was last trained and marks the day to train next.

## Requirements

### Requirement: A day row shows the name and when the day was last trained
In the Tage tab every training day of the active plan SHALL be one row with the rail of the day, its name and when it was last trained, counted in calendar days: "heute", "gestern", "vorgestern" or "vor n Tagen". A day that was never trained SHALL show "Noch kein Training". The row SHALL NOT show a volume, a trend or a duration.

#### Scenario: Day rows say when the day was last trained
- **GIVEN** the active plan has the days A, B, C, and A was last trained 6 days ago, B yesterday and C 2 days ago
- **WHEN** the user opens the Tage tab
- **THEN** the row of A shows "vor 6 Tagen"
- **AND** the row of B shows "gestern"
- **AND** the row of C shows "vorgestern"

#### Scenario: Day trained today says heute
- **GIVEN** the active plan has the days A, B, C and the user finished a training of A today
- **WHEN** the user opens the Tage tab
- **THEN** the row of A shows "heute"

#### Scenario: Day without a training says so
- **GIVEN** the active plan has the days A, B, C and C was never trained
- **WHEN** the user opens the Tage tab
- **THEN** the row of C shows "Noch kein Training"

#### Scenario: Day row shows no volume, no trend and no duration
- **GIVEN** the active plan has the day A with two trainings, the last one with 2.898 kg in 77 minutes
- **WHEN** the user opens the Tage tab
- **THEN** the row of A shows neither a volume nor a trend nor a duration

### Requirement: The day to train next is marked
The Tage tab SHALL mark exactly one day with "Empfohlen": the day that Start shows as the next training.

#### Scenario: The day Start shows is marked Empfohlen
- **GIVEN** the active plan has the days A, B, C and Start shows B as the next training
- **WHEN** the user opens the Tage tab
- **THEN** the row of B shows "Empfohlen"
- **AND** the rows of A and C do not

### Requirement: A day card shows a 14-day timeline of its trainings
In the Tage tab each day card SHALL show 14 cells for the last 14 local calendar days, ending with today on the right, split by a gap into two 7-day windows. An aligned weekday header SHALL stay fixed above the list and be hidden when the plan has no days. A cell SHALL be filled in the day's colour only for a completed training of that day in the active plan on that date (including backlogged trainings). Cells SHALL NOT be individually tappable; tapping one SHALL open the day detail.

#### Scenario: Completed trainings of the last 14 days fill the day's cells
- **GIVEN** the active plan has the days A, B, C, and A has completed trainings 10 days ago and 2 days ago, and B has a completed training today
- **WHEN** the user opens the Tage tab
- **THEN** the card of A shows 14 cells with only the cells for 10 days ago and 2 days ago filled in the colour of A
- **AND** the card of B shows 14 cells with only the rightmost cell (today) filled in the colour of B
- **AND** the 14 weekday labels above the list align with the 14 cells

#### Scenario: Trainings older than 14 days do not fill a cell
- **GIVEN** the active plan has the days A, B, C, and A has a completed training 14 days ago (outside the last 14 calendar days ending today)
- **WHEN** the user opens the Tage tab
- **THEN** the card of A shows 14 empty cells
- **AND** the card of A still shows "vor 14 Tagen"

#### Scenario: Untrained day shows 14 empty cells
- **GIVEN** the active plan has the days A, B, C, and C was never trained
- **WHEN** the user opens the Tage tab
- **THEN** the card of C shows 14 empty cells
- **AND** the card of C shows "Noch kein Training"

#### Scenario: Backlogged training fills its date cell
- **GIVEN** the active plan has the days A, B, C, and the user added a backlogged training of A for 3 days ago
- **WHEN** the user opens the Tage tab
- **THEN** the card of A shows the cell for 3 days ago filled in the colour of A

#### Scenario: Active recovery and trainings of other plans do not fill a cell
- **GIVEN** the active plan P has the days A and B, an active recovery entry was logged 1 day ago, and another plan Q has a completed training of a day 2 days ago
- **WHEN** the user opens the Tage tab
- **THEN** the cards of A and B show empty cells for 1 day ago and 2 days ago

#### Scenario: Paused training does not fill today's cell
- **GIVEN** the active plan has the days A, B, C, and a training of A started today is paused
- **WHEN** the user opens the Tage tab
- **THEN** the rightmost cell (today) on the card of A is empty

#### Scenario: Tapping a cell opens the day detail
- **GIVEN** the active plan has the days A, B, C, and A has a completed training 2 days ago
- **WHEN** the user taps the filled cell or an empty cell on the card of A
- **THEN** the detail view of day A opens

#### Scenario: Weekday header stays visible when scrolling seven days
- **GIVEN** the active plan has the 7 days A, B, C, D, E, F, G
- **WHEN** the user opens the Tage tab and scrolls down to day G
- **THEN** the weekday header remains visible above the scrolling day cards
- **AND** the cards scroll beneath the weekday header

#### Scenario: Empty plan hides the weekday header
- **GIVEN** the active plan has no training days
- **WHEN** the user opens the Tage tab
- **THEN** no weekday header is shown
- **AND** the screen shows "Noch kein Plan. Trainingstage legst du im Tab Plan an."
