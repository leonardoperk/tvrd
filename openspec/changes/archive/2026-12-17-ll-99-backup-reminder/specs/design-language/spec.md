# Spec Delta

## MODIFIED Requirements

### Requirement: Texts carry no emojis and no decoration
Texts of the app SHALL contain no emojis, no check marks and no arrows as decoration. A button SHALL show a word and no icon. A message SHALL carry a sign only where the sign says something its words do not: the backup reminder carries a dot, because nobody asked for it, and an arrow, because a tap on it leads somewhere. A message that answers an action of the user SHALL carry no sign.

#### Scenario: Finish screen shows no emoji
- **GIVEN** a training of day A is open with logged sets
- **WHEN** the user finishes the training
- **THEN** the finish screen shows no emoji

#### Scenario: Messages carry no check mark
- **GIVEN** the week strip on Start has an empty cell for a past date
- **WHEN** the user adds "Aktive Erholung" for that date
- **THEN** the message reads "Aktive Erholung nachgetragen" and shows no check mark

#### Scenario: Message after the backup reminder carries no dot and no arrow
- **GIVEN** the active plan has the days A, B, C, today has no entry, and the message "Backup fällig" stood on Start for its 3 seconds and has gone away
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the message reads "Aktive Erholung geloggt" with "Rückgängig"
- **AND** it shows no dot and no arrow
