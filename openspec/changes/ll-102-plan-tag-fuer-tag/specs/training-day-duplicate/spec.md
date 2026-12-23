## MODIFIED Requirements

### Requirement: The copy lands at the end of the plan
The main action "Duplizieren" SHALL add the copy at the end of the plan, opened immediately, under the name in the field "Name des Tages", with the message "Tag dupliziert". The copy SHALL contain the exercises and supersets of its source in the same order. The source SHALL stay as it is.

#### Scenario: Duplizieren adds the copy at the end
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of A is open with the name "A 2"
- **WHEN** the user taps "Duplizieren"
- **THEN** the segment bar shows 4 segments with segment 4 active
- **AND** "A 2" is open on the card
- **AND** the message "Tag dupliziert" appears

#### Scenario: Copy contains the exercises of its source
- **GIVEN** day A has the exercises X and Y and a superset of Z and W, in this order
- **WHEN** the user duplicates A as "A 2"
- **THEN** "A 2" is open and shows X, Y and the superset of Z and W, in this order
- **AND** tapping segment 1 shows that A still has X, Y and the superset of Z and W

#### Scenario: Name can be changed before duplicating
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag duplizieren" of A is open with the name "A 2"
- **WHEN** the user changes the name to "D" and taps "Duplizieren"
- **THEN** the segment bar shows 4 segments with segment 4 active and day D is open

### Requirement: Duplicating while a training is paused
While a training is paused, the day being trained SHALL NOT be duplicable: its header offers no pencil. The other days SHALL stay duplicable when selected. Duplicating a day SHALL NOT change the paused training.

#### Scenario: Day of the paused training cannot be duplicated
- **GIVEN** the active plan has the days A, B, C and a training of B is paused
- **WHEN** the user opens the Plan tab
- **THEN** day B is open and its header shows no pencil
- **AND** tapping segment 1 (day A) and tapping its pencil opens "Tag bearbeiten" with "Duplizieren"

#### Scenario: Another day can be duplicated while a training is paused
- **GIVEN** the active plan has the days A, B, C and a training of B is paused with two logged sets
- **WHEN** the user opens day A, duplicates A as "A 2" and returns to the training
- **THEN** the plan has the days A, B, C, A 2
- **AND** the training shows the same exercises and the same two logged sets
