# Spec Delta

## ADDED Requirements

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
