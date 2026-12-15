# start-screen Specification

## Purpose

Start answers one question: what do I train next. It shows the next training day, the current week and one action, in each of its states.

## Requirements

### Requirement: Start shows the next training and one action
With a plan and no training today, Start SHALL show the name of the next training day, when it was last trained, the week strip, the exercises of that day with their sets and target reps, the action "Training starten" and below it the quiet line "Aktive Erholung". It SHALL NOT show a volume, a trend, or a control that leads to the list of all days.

#### Scenario: Ready state shows the next day with its exercises
- **GIVEN** the active plan has the days A, B, C, day B is next and was last trained 6 days ago, and B has the exercises X with 3 sets of 8-10 and Y with 3 sets of 12-15
- **WHEN** the user opens Start
- **THEN** Start shows "B" and "Zuletzt vor 6 Tagen"
- **AND** it lists X with "3×8-10" and Y with "3×12-15"
- **AND** it shows "Training starten" and below it "Aktive Erholung"

#### Scenario: Ready state shows no volume, no trend and no way to all days
- **GIVEN** the active plan has the days A, B, C and day B is next with two earlier trainings
- **WHEN** the user opens Start
- **THEN** Start shows no volume and no trend of B
- **AND** Start shows no control "Alle Tage"

### Requirement: Start shows a paused training
While a training is paused, Start SHALL show "Training pausiert" above the name of the day being trained and the exercises of that day. It SHALL offer neither "Training starten" nor "Aktive Erholung". The way back into the training SHALL be the bar above the tabs with the name of the day, the time at which it was paused and "Fortsetzen".

#### Scenario: Paused training is shown with the way back
- **GIVEN** a training of day B was paused at 24:10
- **WHEN** the user opens Start
- **THEN** Start shows "Training pausiert" and "B" with the exercises of B
- **AND** Start shows neither "Training starten" nor "Aktive Erholung"
- **AND** the bar above the tabs shows "B", "Pausiert bei 24:10 min" and "Fortsetzen"

#### Scenario: Fortsetzen opens the paused training
- **GIVEN** a training of day B is paused with two logged sets
- **WHEN** the user taps "Fortsetzen" on Start
- **THEN** the training of B opens with the two logged sets

### Requirement: Start after a training today
When a training was finished today, Start SHALL show the next training day with "Training starten" as in the ready state. In place of "Aktive Erholung" it SHALL show the line "Heute trainiert:" with the name of the day trained today and a cell in that day's colour.

#### Scenario: Trained today shows the next day and what was trained
- **GIVEN** the active plan has the days A, B, C, the user finished a training of A today and B is next
- **WHEN** the user opens Start
- **THEN** Start shows "B" with the exercises of B and "Training starten"
- **AND** below it the line "Heute trainiert: A" with a cell in the colour of A
- **AND** Start does not show "Aktive Erholung"

### Requirement: Aktive Erholung is logged at once and can be taken back
A tap on "Aktive Erholung" on Start SHALL log today as a rest day at once, without a question, and show the message "Aktive Erholung geloggt" with "Rückgängig". Afterwards Start SHALL show the line "Aktive Erholung heute geloggt" in place of "Aktive Erholung", and the cell of today in the week strip SHALL show a rest day. "Training starten" SHALL stay. A tap on "Rückgängig" SHALL remove the entry again.

#### Scenario: Aktive Erholung is logged without a question
- **GIVEN** the active plan has the days A, B, C, day B is next and today has no entry
- **WHEN** the user taps "Aktive Erholung" on Start
- **THEN** no question appears
- **AND** the message "Aktive Erholung geloggt" offers "Rückgängig"
- **AND** the cell of today in the week strip shows a rest day

#### Scenario: Start says that today is a rest day
- **GIVEN** the active plan has the days A, B, C, day B is next and the user logged "Aktive Erholung" today
- **WHEN** the user opens Start
- **THEN** Start shows the line "Aktive Erholung heute geloggt" and no action "Aktive Erholung"
- **AND** Start still shows "B" with "Training starten"

#### Scenario: Rückgängig removes the rest day
- **GIVEN** the user tapped "Aktive Erholung" on Start and the message "Aktive Erholung geloggt" shows
- **WHEN** the user taps "Rückgängig"
- **THEN** Start shows the action "Aktive Erholung" again
- **AND** the cell of today in the week strip is empty
- **AND** "Konsistenz" shows no entry for today

#### Scenario: Rest day stays after the message is gone
- **GIVEN** the user tapped "Aktive Erholung" on Start and did not tap "Rückgängig"
- **WHEN** the message has disappeared and the user opens "Konsistenz"
- **THEN** the cell of today shows "Aktive Erholung"

### Requirement: Start without a plan
Without a plan Start SHALL show "Noch kein Plan", the text "Leg deine Trainingstage an, dann steht hier dein nächstes Training." and the action "Plan anlegen", which opens the Plan tab. It SHALL show no week strip and no list of exercises.

#### Scenario: No plan leads to the Plan tab
- **GIVEN** there is no plan
- **WHEN** the user opens Start and taps "Plan anlegen"
- **THEN** before the tap Start shows "Noch kein Plan" and no week strip
- **AND** after the tap the Plan tab is open
