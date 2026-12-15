# training-day-order Specification

## Purpose

The order of the training days within a plan: how the user changes it in the Plan tab, and what in the app follows that order.

## Requirements

### Requirement: Reorder training days in the Plan tab
In the Plan tab the user SHALL be able to move a training day of the active plan to another position by pressing and holding the day's header and dragging it. The new order SHALL be saved when the day is dropped.

#### Scenario: Move a day to an earlier position
- **GIVEN** the active plan has the days A, B, C, D, E in this order
- **WHEN** the user presses and holds the header of C in the Plan tab, drags it above B and releases
- **THEN** the Plan tab shows the days in the order A, C, B, D, E

#### Scenario: Move a day to the end
- **GIVEN** the active plan has the days A, B, C in this order
- **WHEN** the user presses and holds the header of A, drags it below C and releases
- **THEN** the Plan tab shows the days in the order B, C, A

#### Scenario: New order survives a reload
- **GIVEN** the user has moved C so that the order is A, C, B, D, E
- **WHEN** the app is closed and opened again
- **THEN** the Plan tab shows the days in the order A, C, B, D, E

#### Scenario: Releasing at the original position changes nothing
- **GIVEN** the active plan has the days A, B, C in this order
- **WHEN** the user presses and holds the header of B and releases without dragging
- **THEN** the Plan tab shows the days in the order A, B, C

#### Scenario: Short tap opens a day
- **GIVEN** the active plan has the days A, B, C and all days are closed
- **WHEN** the user taps the header of B and lifts the finger right away
- **THEN** B opens and shows its exercises
- **AND** the order stays A, B, C

#### Scenario: Moving the finger right after touching scrolls the list
- **GIVEN** the active plan has the days A, B, C, D, E
- **WHEN** the user touches the header of C and moves the finger right away
- **THEN** no day lifts
- **AND** the order stays A, B, C, D, E

#### Scenario: Press and hold inside an open day does not lift the day
- **GIVEN** day A is open and shows its exercises
- **WHEN** the user presses and holds an exercise row of A
- **THEN** day A does not lift
- **AND** the order of the days stays the same

### Requirement: Feedback while a day is being moved
While a day is held, the app SHALL make the move visible: the held day lifts out of the list, all days show only their headers, and a gap marks the position where the day will land. After the drop the moved day SHALL be marked briefly and the days that were open before SHALL be open again.

#### Scenario: Held day lifts and the list collapses
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user presses and holds the header of C
- **THEN** C is shown lifted out of the list
- **AND** all days show only their headers
- **AND** a gap marks the position of C

#### Scenario: Gap follows the held day
- **GIVEN** the user holds C in a plan with the days A, B, C
- **WHEN** the user drags C above B
- **THEN** the gap is between A and B

#### Scenario: Moved day is marked after the drop
- **GIVEN** the user holds C in a plan with the days A, B, C
- **WHEN** the user drops C above B
- **THEN** C is marked briefly at its new position

#### Scenario: Open day is open again after the drop
- **GIVEN** day A is open and the user holds C
- **WHEN** the user drops C above B
- **THEN** day A is open again and shows its exercises

#### Scenario: No mark when nothing moved
- **GIVEN** the user holds B in a plan with the days A, B, C
- **WHEN** the user releases B at its original position
- **THEN** no day is marked

### Requirement: Suggested next day follows the new order
The day the start screen suggests next SHALL follow the plan order as it is after a move, without any further step.

#### Scenario: Suggestion changes right after reordering
- **GIVEN** the active plan has the days A, B, C, the last workout was day A and the start screen suggests B
- **WHEN** the user moves C between A and B
- **THEN** the start screen suggests C

#### Scenario: Moving the last trained day moves the suggestion with it
- **GIVEN** the active plan has the days A, B, C, D, the last workout was day B and the start screen suggests C
- **WHEN** the user moves B to the end, so that the order is A, C, D, B
- **THEN** the start screen suggests A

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

### Requirement: Reordering while a workout is paused
While a workout is paused, the user SHALL be able to reorder all days of the active plan, including the day being trained. The content of the day being trained SHALL stay locked, and the paused workout SHALL NOT change.

#### Scenario: Day of the paused workout can be moved
- **GIVEN** the active plan has the days A, B, C and a workout of day B is paused
- **WHEN** the user presses and holds the header of B in the Plan tab, drags it below C and releases
- **THEN** the Plan tab shows the days in the order A, C, B
- **AND** day B still shows "Im laufenden Training, danach wieder bearbeitbar"

#### Scenario: Another day can be moved while a workout is paused
- **GIVEN** the active plan has the days A, B, C and a workout of day B is paused
- **WHEN** the user moves C to the first position
- **THEN** the Plan tab shows the days in the order C, A, B

#### Scenario: Paused workout is unchanged after reordering
- **GIVEN** a workout of day B is paused with two logged sets
- **WHEN** the user moves B to another position and returns to the workout
- **THEN** the workout shows the same exercises and the same two logged sets
