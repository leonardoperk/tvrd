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
