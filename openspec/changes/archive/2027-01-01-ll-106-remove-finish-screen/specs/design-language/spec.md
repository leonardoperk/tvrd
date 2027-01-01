# Spec Delta

## MODIFIED Requirements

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
- **WHEN** the user opens in turn Start, "Tag wählen", a training of A, the Statistik tab, "Progression", "PRs", "Konsistenz" and the Plan tab
- **THEN** each of these screens shows at most one filled action

## REMOVED Requirements

### Requirement: Texts carry no emojis and no decoration
**Reason**: The finish screen no longer exists. The replacement below retains both message scenarios and the text rules.
**Migration**: None. Only the obsolete screen check is retired.

## ADDED Requirements

### Requirement: App text and messages carry no decoration
Texts of the app SHALL contain no emojis, no check marks and no arrows as decoration. A button SHALL show a word and no icon. A message SHALL carry a sign only where the sign says something its words do not: the backup reminder carries a dot, because nobody asked for it, and an arrow, because a tap on it leads somewhere. A message that answers an action of the user SHALL carry no sign.

#### Scenario: Messages carry no check mark
- **GIVEN** the week strip on Start has an empty cell for a past date
- **WHEN** the user adds "Aktive Erholung" for that date
- **THEN** the message reads "Aktive Erholung nachgetragen" and shows no check mark

#### Scenario: Message after the backup reminder carries no dot and no arrow
- **GIVEN** the active plan has the days A, B, C, today has no entry, and the message "Backup fällig" stood on Start for its 3 seconds and has gone away
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the message reads "Aktive Erholung geloggt" with "Rückgängig"
- **AND** it shows no dot and no arrow
