# training-day-order Specification

## Purpose

The order of the training days within a plan: how the user changes it in the Plan tab, and what in the app follows that order.

## Requirements

### Requirement: Reorder training days in the Plan tab
In the Plan tab the user SHALL be able to move a training day of the active plan to another position by pressing and holding its segment in the horizontal segment bar and dragging it sideways. The new order SHALL be saved when the segment is dropped. Holding a segment while superset selection is active SHALL NOT lift the segment.

#### Scenario: Move a day to an earlier position
- **GIVEN** the active plan has the days A, B, C, D, E in this order
- **WHEN** the user presses and holds segment 3 (day C) in the Plan tab, drags it left onto position 2 and releases
- **THEN** the Plan tab shows the days in the order A, C, B, D, E in the segment bar

#### Scenario: Move a day to the end
- **GIVEN** the active plan has the days A, B, C in this order
- **WHEN** the user presses and holds segment 1 (day A), drags it right past segment 3 and releases
- **THEN** the Plan tab shows the days in the order B, C, A in the segment bar

#### Scenario: New order survives a reload
- **GIVEN** the user has moved C so that the order is A, C, B, D, E
- **WHEN** the app is closed and opened again
- **THEN** the Plan tab shows the days in the order A, C, B, D, E in the segment bar

#### Scenario: Releasing at the original position changes nothing
- **GIVEN** the active plan has the days A, B, C in this order
- **WHEN** the user presses and holds segment 2 (day B) and releases without dragging
- **THEN** the Plan tab shows the days in the order A, B, C in the segment bar

#### Scenario: Short tap opens a day
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user taps segment 2 (day B) and lifts the finger right away
- **THEN** day B opens and shows its exercises
- **AND** the order stays A, B, C

#### Scenario: Moving the finger right after touching scrolls the list
- **GIVEN** the active plan has the days A, B, C, D, E
- **WHEN** the user touches segment 3 (day C) and moves the finger right away
- **THEN** no segment lifts
- **AND** the order stays A, B, C, D, E

#### Scenario: Press and hold inside an open day does not lift the day
- **GIVEN** day A is open and shows its exercises
- **WHEN** the user presses and holds an exercise row of A
- **THEN** no segment lifts
- **AND** the order of the days stays the same

#### Scenario: Holding a segment while selecting a superset does not lift it
- **GIVEN** the active plan has the days A, B, C, day A is open and superset selection is active
- **WHEN** the user presses and holds segment 2 (day B)
- **THEN** segment 2 does not lift
- **AND** the order stays A, B, C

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
While a workout is paused, the user SHALL be able to reorder all days of the active plan via the segment bar, including the day being trained. The content of the day being trained SHALL stay locked, and the paused workout SHALL NOT change.

#### Scenario: Day of the paused workout can be moved
- **GIVEN** the active plan has the days A, B, C and a workout of day B is paused
- **WHEN** the user presses and holds segment 2 (day B) in the Plan tab, drags it right past segment 3 and releases
- **THEN** the Plan tab shows the days in the order A, C, B
- **AND** day B still shows "Im laufenden Training, danach wieder bearbeitbar"

#### Scenario: Another day can be moved while a workout is paused
- **GIVEN** the active plan has the days A, B, C and a workout of day B is paused
- **WHEN** the user moves segment 3 (day C) to position 1
- **THEN** the Plan tab shows the days in the order C, A, B

#### Scenario: Paused workout is unchanged after reordering
- **GIVEN** a workout of day B is paused with two logged sets
- **WHEN** the user moves B to another position and returns to the workout
- **THEN** the workout shows the same exercises and the same two logged sets

### Requirement: Feedback while a segment is being moved
While a segment is held, the app SHALL lift the held segment and slide neighbouring segments sideways to make room, with no dashed gap. After the drop the moved segment SHALL be marked briefly at its new position, and the day that was open before the drag SHALL stay open.

#### Scenario: Held segment lifts and neighbours make room
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user presses and holds segment 3 (day C) and drags it left over segment 2
- **THEN** segment 3 is shown lifted out of the bar
- **AND** segment 2 slides to the right with no dashed gap

#### Scenario: Moved segment is marked after the drop
- **GIVEN** the user holds segment 3 (day C) in a plan with the days A, B, C
- **WHEN** the user drops it on position 2
- **THEN** the segment of C is marked briefly at position 2

#### Scenario: Open day stays open after another day is moved
- **GIVEN** day A is open and the user holds segment 3 (day C)
- **WHEN** the user drops it on position 1 so that the order is C, A, B
- **THEN** day A stays open and shows "Tag 2 von 3"

#### Scenario: No mark when nothing moved
- **GIVEN** the user holds segment 2 (day B) in a plan with the days A, B, C
- **WHEN** the user releases segment 2 at its original position
- **THEN** no segment is marked
