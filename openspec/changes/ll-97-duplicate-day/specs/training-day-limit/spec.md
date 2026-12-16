# Spec Delta

## ADDED Requirements

### Requirement: A full plan offers no Duplizieren
The limit of 7 training days SHALL hold for duplicating as well. While a plan holds 7 days, the sheet "Tag bearbeiten" SHALL NOT offer "Duplizieren". Up to that number a day SHALL be duplicable.

#### Scenario: Plan with 7 days offers no Duplizieren
- **GIVEN** the active plan has the 7 days A, B, C, D, E, F, G
- **WHEN** the user taps the pencil in the header of B
- **THEN** the sheet "Tag bearbeiten" offers "Tag löschen" and "Speichern"
- **AND** no "Duplizieren"

#### Scenario: Seventh day can be a copy
- **GIVEN** the active plan has the 6 days A, B, C, D, E, F
- **WHEN** the user duplicates A as "A 2"
- **THEN** the Plan tab shows the 7 days A, B, C, D, E, F, A 2
- **AND** the Plan tab offers no control to add a training day
