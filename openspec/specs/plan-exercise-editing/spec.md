# plan-exercise-editing Specification

## Purpose

Editing, removing and adding the exercises of a training day in the Plan tab, including an exercise that lies in several days.

## Requirements

### Requirement: A tap on an exercise opens its sheet
In an open day of the Plan tab a tap on an exercise row SHALL open the sheet "Übung bearbeiten" with "Name", "Sets", "Ziel Wdh", "Gewicht-Schritt" and "Pause", and with the actions "Entfernen" and "Speichern". The row SHALL show no control to edit and none to remove. For an exercise inside a superset the sheet SHALL leave out "Sets" and "Pause" and say "Sets und Pause gelten für das ganze Superset."

#### Scenario: Tap on the row opens Übung bearbeiten
- **GIVEN** day A has the exercise X with 3 sets, 8-10 reps and 120 s pause
- **WHEN** the user taps the row of X in the Plan tab
- **THEN** the sheet "Übung bearbeiten" shows the name X, "3" for "Sets", "8" and "10" for "Ziel Wdh" and "120" for "Pause"
- **AND** it offers "Entfernen" and "Speichern"

#### Scenario: Exercise row has no pencil and no cross
- **GIVEN** day A has the exercises X and Y
- **WHEN** the user opens A in the Plan tab
- **THEN** the rows of X and Y show neither a control to edit nor a control to remove

#### Scenario: Exercise in a superset has no fields for sets and pause
- **GIVEN** day A has a superset of the exercises Y and Z
- **WHEN** the user taps the row of Y
- **THEN** the sheet "Übung bearbeiten" shows "Name", "Ziel Wdh" and "Gewicht-Schritt"
- **AND** it shows neither "Sets" nor "Pause"
- **AND** it shows "Sets und Pause gelten für das ganze Superset."

#### Scenario: Tap picks the exercise while a superset is being put together
- **GIVEN** day A has the exercises X, Y, Z and the user has started to pick exercises for a superset with X
- **WHEN** the user taps the row of Y
- **THEN** Y is picked for the superset
- **AND** the sheet "Übung bearbeiten" does not open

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

### Requirement: Removing an exercise can be taken back
"Entfernen" SHALL remove the exercise from the day at once, without a question, and show the message "Übung entfernt" with "Rückgängig". A tap on "Rückgängig" SHALL put the exercise back at its place. The exercise SHALL stay in every other day that contains it, and its history SHALL stay.

#### Scenario: Entfernen removes at once and offers Rückgängig
- **GIVEN** day A has the exercises X, Y, Z in this order
- **WHEN** the user taps the row of Y and then "Entfernen"
- **THEN** day A shows X, Z and no question appeared
- **AND** the message "Übung entfernt" offers "Rückgängig"

#### Scenario: Rückgängig puts the exercise back at its place
- **GIVEN** day A had the exercises X, Y, Z, the user removed Y and the message "Übung entfernt" shows
- **WHEN** the user taps "Rückgängig"
- **THEN** day A shows X, Y, Z in this order

#### Scenario: Removed exercise stays in the other day
- **GIVEN** the exercise X lies in the days A and B
- **WHEN** the user removes X from A
- **THEN** day B still contains X

#### Scenario: Removed exercise keeps its history
- **GIVEN** day A has the exercise X with a maximum weight of 32,5 kg from earlier trainings
- **WHEN** the user removes X from A and adds it again through "Übung hinzufügen"
- **THEN** the screen "PRs" still shows X with 32,5 kg

#### Scenario: Removing one of two exercises dissolves the superset
- **GIVEN** day A has a superset of the exercises Y and Z
- **WHEN** the user removes Y
- **THEN** day A shows Z as a single exercise without a bracket

#### Scenario: Rückgängig restores the superset
- **GIVEN** day A had a superset of Y and Z, the user removed Y and the message "Übung entfernt" shows
- **WHEN** the user taps "Rückgängig"
- **THEN** day A shows the superset of Y and Z again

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

### Requirement: Adding an exercise to a superset
"Superset bearbeiten" SHALL offer a row to add an exercise. It SHALL open "Übung hinzufügen" with the way back to "Superset bearbeiten". The list SHALL offer no supersets. A tap on an exercise SHALL add it to the superset and show "Superset bearbeiten" again.

#### Scenario: Exercise is added to the superset
- **GIVEN** day A has a superset of Y and Z and the user has opened "Übung hinzufügen" from "Superset bearbeiten"
- **WHEN** the user taps the exercise W
- **THEN** "Superset bearbeiten" shows Y, Z and W

#### Scenario: List for a superset offers no supersets
- **GIVEN** day B has a superset of U and V, and day A has a superset of Y and Z
- **WHEN** the user opens "Übung hinzufügen" from "Superset bearbeiten" of the superset in A
- **THEN** the list does not offer the superset of U and V

### Requirement: An exercise in several days says so when it is edited
For an exercise that lies in several days the sheet "Übung bearbeiten" SHALL say in how many days it lies. Its row in the plan SHALL carry no mark for this. When "Sets", "Ziel Wdh", "Gewicht-Schritt" or "Pause" change, the app SHALL ask whether the change counts for all days or only here, with "Für alle ändern", "Nur hier (neue Übung)" and "Abbrechen". A new name alone SHALL NOT ask.

#### Scenario: Sheet says in how many days the exercise lies
- **GIVEN** the exercise X lies in the days A and B
- **WHEN** the user taps the row of X in A
- **THEN** the sheet "Übung bearbeiten" shows "Liegt in 2 Tagen."
- **AND** the row of X in the plan carries no mark for it

#### Scenario: Changed pause asks for whom it counts
- **GIVEN** the exercise X lies in the days A and B with 60 s pause and its sheet is open in A
- **WHEN** the user changes "Pause" to 90 and taps "Speichern"
- **THEN** the sheet "In mehreren Tagen oder Plänen" appears with the text "Diese Übung liegt in 2 Tagen. Soll die Änderung für alle gelten oder nur hier eine eigene Übung werden?"
- **AND** it offers "Für alle ändern", "Nur hier (neue Übung)" and "Abbrechen"

#### Scenario: Für alle ändern changes the exercise in every day
- **GIVEN** the exercise X lies in the days A and B with 60 s pause, and the user changed "Pause" to 90 in A
- **WHEN** the user taps "Für alle ändern"
- **THEN** X has 90 s pause in A and in B
- **AND** the message "In allen Tagen aktualisiert" appears

#### Scenario: Nur hier makes an exercise of its own
- **GIVEN** the exercise X lies in the days A and B with 60 s pause, and the user changed "Pause" to 90 in A
- **WHEN** the user taps "Nur hier (neue Übung)"
- **THEN** X has 90 s pause in A and 60 s pause in B
- **AND** the message "Als eigene Übung angelegt" appears
- **AND** the sheet "Übung bearbeiten" of X in A no longer says "Liegt in 2 Tagen."

#### Scenario: Abbrechen changes nothing
- **GIVEN** the exercise X lies in the days A and B with 60 s pause, and the user changed "Pause" to 90 in A
- **WHEN** the user taps "Abbrechen"
- **THEN** X has 60 s pause in A and in B

#### Scenario: New name alone does not ask
- **GIVEN** the exercise "Face Pull" lies in the days A and B and its sheet is open in A
- **WHEN** the user changes the name to "Face Pull am Seil" and taps "Speichern"
- **THEN** no question appears
- **AND** the exercise is named "Face Pull am Seil" in A and in B
