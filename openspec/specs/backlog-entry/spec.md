# backlog-entry Specification

## Purpose

Adding a training or "Aktive Erholung" for a past day that has no entry, from the week strip on Start.

## Requirements

### Requirement: A past day is added in one step
A tap on an empty cell of the week strip SHALL open the sheet "Tag nachtragen" with the date of that cell. The sheet SHALL list the training days of the active plan in plan order, each with its rail, and below them "Aktive Erholung". A tap on a training day SHALL open a training of that day for that date. There SHALL be no step in between that asks whether a training or a rest is meant.

#### Scenario: Sheet lists the training days and Aktive Erholung
- **GIVEN** the active plan has the days A, B, C and last Saturday has no entry
- **WHEN** the user taps the cell of last Saturday in the week strip
- **THEN** the sheet "Tag nachtragen" shows the date of last Saturday
- **AND** it lists A, B, C in this order, each with the rail of its day
- **AND** it shows "Aktive Erholung" below them

#### Scenario: Tap on a day opens its training for that date
- **GIVEN** the active plan has the days A, B, C and the sheet "Tag nachtragen" shows for last Saturday
- **WHEN** the user taps B
- **THEN** a training of B opens
- **AND** its header shows the date of last Saturday

#### Scenario: Finished training fills the cell of its date
- **GIVEN** the user has opened a training of day B for last Saturday and logged 3 sets
- **WHEN** the user finishes the training and goes back to Start
- **THEN** the cell of last Saturday in the week strip shows the colour of B
- **AND** Start does not show "Heute trainiert"

#### Scenario: Aktive Erholung is added with one tap
- **GIVEN** the sheet "Tag nachtragen" shows for last Saturday
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the sheet closes and the cell of last Saturday shows a rest day
- **AND** the message "Aktive Erholung nachgetragen" appears

### Requirement: A rest day added for a past date can be taken back
The message "Aktive Erholung nachgetragen" SHALL offer "Rückgängig". A tap on "Rückgängig" SHALL remove the entry again, so that the date has no entry.

#### Scenario: Message offers Rückgängig
- **GIVEN** the sheet "Tag nachtragen" shows for last Saturday
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the message "Aktive Erholung nachgetragen" offers "Rückgängig"

#### Scenario: Rückgängig empties the date again
- **GIVEN** the user added "Aktive Erholung" for last Saturday and the message "Aktive Erholung nachgetragen" shows
- **WHEN** the user taps "Rückgängig"
- **THEN** the cell of last Saturday in the week strip is empty
- **AND** "Konsistenz" shows no entry for last Saturday

#### Scenario: Rest day stays after the message is gone
- **GIVEN** the user added "Aktive Erholung" for last Saturday and did not tap "Rückgängig"
- **WHEN** the message has disappeared and the user opens "Konsistenz"
- **THEN** the cell of last Saturday shows "Aktive Erholung"

### Requirement: Adding a past day while a training is paused
While a training is paused, the sheet "Tag nachtragen" SHALL open as usual. A tap on a training day SHALL NOT open a second training and SHALL show the message "Erst das pausierte Training beenden". "Aktive Erholung" SHALL be added as usual. The paused training SHALL NOT change.

#### Scenario: No second training while one is paused
- **GIVEN** a training of day A is paused with 2 logged sets and the sheet "Tag nachtragen" shows for last Saturday
- **WHEN** the user taps B
- **THEN** no training of B opens and the message "Erst das pausierte Training beenden" appears
- **AND** the paused training of A still has its 2 logged sets

#### Scenario: Aktive Erholung can be added while a training is paused
- **GIVEN** a training of day A is paused with 2 logged sets and the sheet "Tag nachtragen" shows for last Saturday
- **WHEN** the user taps "Aktive Erholung"
- **THEN** the cell of last Saturday shows a rest day
- **AND** the paused training of A still has its 2 logged sets
