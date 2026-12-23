## MODIFIED Requirements

### Requirement: Saving an exercise needs its required fields
Name, sets and the lower target reps SHALL be required for an exercise, when it is created and when it is edited. For an exercise inside a superset, name and the lower target reps SHALL be required. "Speichern" SHALL NOT be available while a required field is empty. The app SHALL NOT fill a required field on its own. An empty "Gewicht-Schritt" SHALL count as 2,5 kg and an empty "Pause" as 90 s.

#### Scenario: Name alone does not allow saving
- **GIVEN** the user has opened "Neue Übung" for day A
- **WHEN** the user types the name "Landmine Press" and leaves "Sets" and "Ziel Wdh" empty
- **THEN** "Speichern" is not available

#### Scenario: Name, sets and target reps allow saving
- **GIVEN** the user has opened "Neue Übung" for day A
- **WHEN** the user types the name "Landmine Press", "3" for "Sets", "8" and "10" for "Ziel Wdh" and taps "Speichern"
- **THEN** day A ends with the exercise "Landmine Press" showing "3" under "Sets", "8-10" under "Wdh" and "90 s" under "Pause"
- **AND** the message "Übung angelegt" appears

#### Scenario: Empty step and pause take the usual values
- **GIVEN** the user has opened "Neue Übung" for day A and typed "Landmine Press", "3" for "Sets" and "8" and "10" for "Ziel Wdh"
- **WHEN** the user leaves "Gewicht-Schritt" and "Pause" empty and taps "Speichern"
- **THEN** the sheet "Übung bearbeiten" of "Landmine Press" shows "2,5" for "Gewicht-Schritt" and "90" for "Pause"

#### Scenario: Emptied required field blocks saving an edit
- **GIVEN** day A has the exercise X with 3 sets and 8-10 reps and its sheet "Übung bearbeiten" is open
- **WHEN** the user empties both fields of "Ziel Wdh"
- **THEN** "Speichern" is not available
- **AND** after closing the sheet X still shows "3" under "Sets" and "8-10" under "Wdh"

#### Scenario: New exercise in a superset needs name and target reps
- **GIVEN** day A has a superset of Y and Z and the user has opened "Neue Übung" from "Superset bearbeiten"
- **WHEN** the user types the name "Hammer Curl" and "10" and "12" for "Ziel Wdh"
- **THEN** "Speichern" is available
- **AND** the sheet shows neither "Sets" nor "Pause"

### Requirement: Target reps are numbers, and the upper value is greater than the lower
"Ziel Wdh" SHALL be two fields that take digits only: a lower value and, after the word "bis", an optional upper value. Where an upper value is given, it SHALL be greater than the lower. Otherwise "Speichern" SHALL NOT be available and the sheet SHALL say "Wdh bis muss größer sein als von." This SHALL hold when an exercise is created and when it is edited.

#### Scenario: Range is saved as from and to
- **GIVEN** the user has opened "Neue Übung" for day A and typed the name "Landmine Press" and "3" for "Sets"
- **WHEN** the user types "8" and "10" for "Ziel Wdh" and taps "Speichern"
- **THEN** day A shows "Landmine Press" with "3" under "Sets" and "8-10" under "Wdh"

#### Scenario: Lower value alone is enough
- **GIVEN** the user has opened "Neue Übung" for day A and typed the name "Landmine Press" and "3" for "Sets"
- **WHEN** the user types "10" into the first field of "Ziel Wdh", leaves the second empty and taps "Speichern"
- **THEN** day A shows "Landmine Press" with "3" under "Sets" and "10" under "Wdh"

#### Scenario: Upper value below the lower blocks saving
- **GIVEN** the user has opened "Neue Übung" for day A and typed the name "Landmine Press" and "3" for "Sets"
- **WHEN** the user types "12" and "8" for "Ziel Wdh"
- **THEN** "Speichern" is not available
- **AND** the sheet shows "Wdh bis muss größer sein als von."

#### Scenario: Upper value equal to the lower blocks saving
- **GIVEN** the user has opened "Neue Übung" for day A and typed the name "Landmine Press" and "3" for "Sets"
- **WHEN** the user types "10" and "10" for "Ziel Wdh"
- **THEN** "Speichern" is not available
- **AND** the sheet shows "Wdh bis muss größer sein als von."

#### Scenario: Fields take digits only
- **GIVEN** the user has opened "Neue Übung" for day A
- **WHEN** the user types "1a-2" into the first field of "Ziel Wdh"
- **THEN** the field shows "12"

#### Scenario: Rule holds when an exercise is edited
- **GIVEN** day A has the exercise X with 3 sets and 8-10 reps and its sheet "Übung bearbeiten" is open
- **WHEN** the user changes the second field of "Ziel Wdh" to "6"
- **THEN** "Speichern" is not available
- **AND** after closing the sheet X still shows "3" under "Sets" and "8-10" under "Wdh"

### Requirement: Adding an exercise goes through one list
The row "Übung" of a day SHALL open the sheet "Übung hinzufügen" with the search field "Übung suchen" and a list. The first row of the list SHALL be "Neue Übung". Below it the list SHALL offer the existing exercises that are not in this day. A tap on an exercise SHALL add it at the end of the day at once and show "Übung hinzugefügt". Exercises with the same name SHALL be told apart by the value in which they differ.

#### Scenario: List offers Neue Übung first and the exercises not in the day
- **GIVEN** the exercises X, Y, Z exist and day A has X
- **WHEN** the user taps the row "Übung" of A
- **THEN** the sheet "Übung hinzufügen" shows "Neue Übung" as the first row
- **AND** below it Y and Z, and not X

#### Scenario: Tap on an exercise adds it at once
- **GIVEN** the sheet "Übung hinzufügen" of day A shows the exercise Y with 3 sets and 15-20 reps
- **WHEN** the user taps Y
- **THEN** the sheet closes and day A ends with Y showing "3" under "Sets" and "15-20" under "Wdh"
- **AND** the message "Übung hinzugefügt" appears

#### Scenario: Search narrows the list
- **GIVEN** the sheet "Übung hinzufügen" of day A offers "Cable Row", "Hammer Curl" and "Upright Row"
- **WHEN** the user types "row" into the search field
- **THEN** the list shows "Neue Übung", "Cable Row" and "Upright Row"

#### Scenario: Search without a hit says so
- **GIVEN** the sheet "Übung hinzufügen" of day A offers "Cable Row" and "Hammer Curl"
- **WHEN** the user types "xyz" into the search field
- **THEN** the list shows "Neue Übung" and the text "Kein Treffer für „xyz"."

#### Scenario: Nothing left to add says so
- **GIVEN** the exercises X and Y exist and day A has both
- **WHEN** the user taps the row "Übung" of A
- **THEN** the list shows "Neue Übung" and the text "Keine weiteren Übungen vorhanden."

#### Scenario: Same name with different values is told apart
- **GIVEN** two exercises "Dips" exist, one with 120 s pause and one with 60 s pause, and day A has neither
- **WHEN** the user taps the row "Übung" of A
- **THEN** the list shows "Dips" twice, once with "Pause 120 s" and once with "Pause 60 s"
