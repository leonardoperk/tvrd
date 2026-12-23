# Spec Delta

## ADDED Requirements

### Requirement: Start shows one training day and one action
With a plan and no paused training, Start SHALL show one training day: the suggested one, or the one the user chose. It SHALL show the name, when the day was last trained, the week strip, the exercises with their sets and target reps, and the action "Training starten", which starts that day. With no entry for today it SHALL show the quiet line "Aktive Erholung" below. It SHALL NOT show a volume or a trend.

#### Scenario: Ready state shows the next day with its exercises
- **GIVEN** the active plan has the days A, B, C, day B is next and was last trained 6 days ago, and B has the exercises X with 3 sets of 8-10 and Y with 3 sets of 12-15
- **WHEN** the user opens Start
- **THEN** Start shows "B" and "Zuletzt vor 6 Tagen"
- **AND** it lists X with "3×8-10" and Y with "3×12-15"
- **AND** it shows "Training starten" and below it "Aktive Erholung"

#### Scenario: Suggested day starts with one tap
- **GIVEN** the active plan has the days A, B, C and day B is next
- **WHEN** the user opens the app and taps "Training starten"
- **THEN** a training of B opens

#### Scenario: Ready state shows no volume and no trend
- **GIVEN** the active plan has the days A, B, C and day B is next with two earlier trainings
- **WHEN** the user opens Start
- **THEN** Start shows no volume and no trend of B

## MODIFIED Requirements

### Requirement: Start shows a paused training
While a training is paused, Start SHALL show "Training pausiert" above the name of the day being trained and the exercises of that day. It SHALL offer neither "Training starten" nor "Aktive Erholung" nor the choice of another day. The way back into the training SHALL be the bar above the tabs with the name of the day, the time at which it was paused and "Fortsetzen".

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

#### Scenario: Paused training offers no choice of another day
- **GIVEN** the active plan has the days A, B, C and a training of day B is paused
- **WHEN** the user opens Start and taps the name "B"
- **THEN** the name carries no arrow
- **AND** no sheet opens

## REMOVED Requirements

### Requirement: Start shows the next training and one action
**Reason**: It ruled out a control on Start that leads to all days. That rule came from LL-95 "UI harmonisieren: Design Leitfarbe für alle Screens", when the Tage tab stood next door. With LL-104 the tab is gone and Start is the way to the days.
**Migration**: Replaced by "Start shows one training day and one action", which keeps everything else.
