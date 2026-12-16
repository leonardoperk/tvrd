# training-day-color Specification

## Purpose

A training day has a colour that identifies it wherever the app shows the day, so the user learns which colour stands for which training.

## Requirements

### Requirement: A training day keeps its colour
A training day SHALL keep its colour when its position in the plan changes. The colour belongs to the day, not to its position.

#### Scenario: Colour stays with the day when it moves
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user moves C to the first position
- **THEN** C still has colour 3, A still has colour 1 and B still has colour 2

#### Scenario: Colour survives a reload
- **GIVEN** the user has moved C to the first position and C has colour 3
- **WHEN** the app is closed and opened again
- **THEN** C has colour 3

#### Scenario: Colour stays when another day is deleted
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user deletes A
- **THEN** B still has colour 2 and C still has colour 3

### Requirement: A new day gets a free colour
Day colours SHALL come from one pool of 7 colours that all plans share. A new training day SHALL get a colour of the pool that no other day in the same plan uses. Which of the free colours it gets is not specified. The colour of a deleted day SHALL be free again.

#### Scenario: New day gets a colour no other day uses
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user adds the day D
- **THEN** D has a pool colour other than 1, 2 and 3

#### Scenario: Colour of a deleted day is free again
- **GIVEN** the active plan has the days A, B, C, D, E, F, G with the pool colours 1 to 7
- **WHEN** the user deletes B and then adds the day H
- **THEN** H has colour 2

#### Scenario: Colours are counted per plan
- **GIVEN** plan P has 7 days that use all 7 pool colours and the active plan Q has no days
- **WHEN** the user adds the day C to plan Q
- **THEN** C has one of the 7 pool colours

### Requirement: A copied plan keeps the day colours
When a plan is created as a copy of another plan, each day in the copy SHALL have the colour of the day it was copied from.

#### Scenario: Copy keeps the colours of its source
- **GIVEN** plan P has the days A and C with the pool colours 1 and 3
- **WHEN** the user creates a new plan as "Kopie" of P and activates it
- **THEN** in the copy A has colour 1 and C has colour 3

### Requirement: Existing data keeps the colours it shows today
For data saved before this change, every training day SHALL keep the colour it showed before: the pool colour of its position in its plan at the time of the update. This SHALL apply to all plans, not only the active one.

#### Scenario: Days saved before this change keep their colours
- **GIVEN** data saved before this change with an active plan that has the days A, B, C in this order
- **WHEN** the app is opened with this change for the first time
- **THEN** A has colour 1, B has colour 2 and C has colour 3

#### Scenario: Migrated colours stay with the day
- **GIVEN** data saved before this change with the days A, B, C, opened once with this change
- **WHEN** the user moves C to the first position
- **THEN** C still has colour 3

#### Scenario: Days of an inactive plan keep their colours
- **GIVEN** data saved before this change with an inactive plan R that has the days X, Y in this order
- **WHEN** the app is opened with this change and the user activates R
- **THEN** X has colour 1 and Y has colour 2

### Requirement: A duplicated day gets a free colour
A duplicated day SHALL get a colour of the pool that no other day in the same plan uses, like a new day. It SHALL NOT take the colour of its source. The sheet "Tag duplizieren" SHALL already carry the colour the copy gets.

#### Scenario: Copy gets a colour no other day uses
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3
- **WHEN** the user duplicates A as "A 2"
- **THEN** "A 2" has a pool colour other than 1, 2 and 3
- **AND** A still has colour 1

#### Scenario: Sheet Tag duplizieren carries the colour of the copy
- **GIVEN** the active plan has the days A, B, C with the pool colours 1, 2, 3 and the sheet "Tag duplizieren" of A is open
- **WHEN** the user taps "Duplizieren"
- **THEN** "A 2" has the colour the sheet "Tag duplizieren" carried
