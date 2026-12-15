# Spec Delta

## MODIFIED Requirements

### Requirement: Statistics follow the new order
Where the statistics list the training days of the active plan, the days SHALL appear in plan order. Moving a day SHALL NOT change any statistics value.

#### Scenario: Progression lists the days in the new order
- **GIVEN** the active plan has the days A, B, C and each day has exercises with at least two workouts
- **WHEN** the user moves C to the first position and opens "Progression"
- **THEN** the groups appear in the order C, A, B

#### Scenario: Konsistenz legend lists the days in the new order
- **GIVEN** the active plan has the days A, B, C
- **WHEN** the user moves C to the first position and opens "Konsistenz"
- **THEN** the legend lists the days in the order C, A, B

#### Scenario: Konsistenz values stay the same
- **GIVEN** the active plan has the days A, B, C with workouts in the last weeks
- **WHEN** the user moves C to the first position and opens "Konsistenz"
- **THEN** the figures above the weeks and the week rows show the same values as before the move
