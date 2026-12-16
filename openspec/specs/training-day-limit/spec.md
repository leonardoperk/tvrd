# training-day-limit Specification

## Purpose

A plan covers one week as one cycle, so it holds a limited number of training days.

## Requirements

### Requirement: A plan has at most 7 training days
A plan SHALL hold at most 7 training days. Up to that number the user SHALL be able to add days as before. While a plan holds 7 days, no day can be added to it.

#### Scenario: Seventh day can be added
- **GIVEN** the active plan has the 6 days A, B, C, D, E, F
- **WHEN** the user adds the day G
- **THEN** the Plan tab shows the 7 days A, B, C, D, E, F, G

#### Scenario: Plan with 7 days accepts no eighth day
- **GIVEN** the active plan has the 7 days A, B, C, D, E, F, G
- **WHEN** the user opens the Plan tab
- **THEN** the Plan tab offers no control to add a training day

#### Scenario: Deleting a day makes room again
- **GIVEN** the active plan has the 7 days A, B, C, D, E, F, G
- **WHEN** the user deletes B and then adds the day H
- **THEN** the Plan tab shows the 7 days A, C, D, E, F, G, H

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
