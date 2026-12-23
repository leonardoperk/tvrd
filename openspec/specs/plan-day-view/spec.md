# plan-day-view Specification

## Purpose

The Plan tab shows one training day at a time and keeps the days of the active plan within reach.

## Requirements

### Requirement: Plan tab shows one training day at a time as a table
The Plan tab SHALL show a horizontal segment bar (position number and day rail per day, plus "+ Tag" while fewer than 7 days exist) above one open training day card. Days with exercises SHALL display "Sets", "Wdh" and "Pause" in fixed columns; empty days SHALL hide those headers. An empty plan SHALL show "+ Tag" above "Noch keine Trainingstage."

#### Scenario: Plan tab shows one day as a table with segment bar
- **GIVEN** the active plan has the days A, B, C, and A has the exercise X with 3 sets, 8-10 reps and 120 s pause and a superset of Y and Z with 3 sets and 60 s pause
- **WHEN** the user opens the Plan tab with day A active
- **THEN** the segment bar shows segments 1, 2, 3 and "+ Tag"
- **AND** only day A is shown as a card, with the heading "Tag 1 von 3" and column headers "Sets", "Wdh" and "Pause"
- **AND** the row of X shows "3", "8-10" and "120 s" in those columns
- **AND** the superset header shows "Superset" with an arrow right after the word, "3" under "Sets" and "60 s" under "Pause"

#### Scenario: Day without exercises hides column headers
- **GIVEN** the active plan has the days A, B, C, and day B has no exercises
- **WHEN** the user opens day B in the Plan tab
- **THEN** day B shows "Noch keine Übungen" and the row "Übung"
- **AND** the column headers "Sets", "Wdh" and "Pause" are not shown

#### Scenario: Empty plan shows Tag control in the segment bar
- **GIVEN** the active plan has no training days
- **WHEN** the user opens the Plan tab
- **THEN** the segment bar shows "+ Tag" with no day segments
- **AND** below it the screen shows "Noch keine Trainingstage."

### Requirement: Switching days via segment tap or card swipe
The user SHALL be able to switch the open day by tapping its segment in the bar or by swiping the day card horizontally. Swiping past the first or last day SHALL stop with resistance and SHALL NOT wrap around.

#### Scenario: Tap on a segment opens that day
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user taps segment 3
- **THEN** day C opens and segment 3 is marked as active

#### Scenario: Swipe left opens the next day
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user swipes the day card to the left
- **THEN** day B opens and segment 2 is marked as active

#### Scenario: Swipe right opens the previous day
- **GIVEN** the active plan has the days A, B, C and day B is open
- **WHEN** the user swipes the day card to the right
- **THEN** day A opens and segment 1 is marked as active

#### Scenario: Swipe past the first or last day does not wrap around
- **GIVEN** the active plan has the days A, B, C and day A is open
- **WHEN** the user swipes the day card to the right
- **THEN** day A stays open
- **AND** when the user opens day C and swipes the day card to the left, day C stays open

### Requirement: Initial and remembered open day
After the app starts, the Plan tab SHALL open the suggested next day, or the day of a paused training if one is paused. While the app stays open, switching tabs and returning to Plan SHALL keep the last open day. Creating or duplicating a day SHALL open that day immediately. Deleting the open day SHALL open the day that moves into its position, or the new last day if the deleted day was last.

#### Scenario: App start opens the suggested day in the Plan tab
- **GIVEN** the active plan has the days A, B, C, the last workout was day A and no training is paused
- **WHEN** the app is opened and the user taps the tab "Plan"
- **THEN** day B is open in the Plan tab

#### Scenario: Paused training opens its day in the Plan tab
- **GIVEN** the active plan has the days A, B, C, Start suggests B, and a training of day C is paused
- **WHEN** the app is opened and the user taps the tab "Plan"
- **THEN** day C is open in the Plan tab and shows "Im laufenden Training, danach wieder bearbeitbar"

#### Scenario: Last open day is remembered across tab switches
- **GIVEN** the active plan has the days A, B, C and the user tapped segment 3 in the Plan tab
- **WHEN** the user taps the tab "Statistik" and then taps the tab "Plan"
- **THEN** day C is still open

#### Scenario: Deleting the open day opens the day that takes its place
- **GIVEN** the active plan has the days A, B, C and day B is open
- **WHEN** the user opens "Tag bearbeiten" of B, taps "Tag löschen" and confirms with "Löschen"
- **THEN** the plan shows segments 1 and 2 and day C is open

### Requirement: Superset selection stays usable and ends on day change
When the user enters superset selection on a long day, the actions "Abbrechen" and "Superset erstellen" SHALL scroll into view above the bottom fade and tab bar. While selection is active, swiping the day card SHALL NOT switch the day. Tapping another segment SHALL end selection without asking and open that day.

#### Scenario: Selection actions scroll into view on a long day
- **GIVEN** day A has 6 exercises including a superset so that its bottom reaches behind the tab bar
- **WHEN** the user presses and holds the grip of the first single exercise to start superset selection
- **THEN** "Abbrechen" and "Superset erstellen" are visible above the bottom fade and the tab bar without manual scrolling

#### Scenario: Swiping the card does not switch the day during selection
- **GIVEN** the active plan has the days A, B, C, day A is open and superset selection is active with one exercise picked
- **WHEN** the user swipes the day card to the left
- **THEN** day A stays open and superset selection stays active

#### Scenario: Tapping another segment ends selection and opens that day
- **GIVEN** the active plan has the days A, B, C, day A is open and superset selection is active with one exercise picked
- **WHEN** the user taps segment 2
- **THEN** day B opens without a question
- **AND** returning to segment 1 shows day A without superset selection active
