# statistics-display Specification

## Purpose

What the statistics screens show for an exercise, a trend and the consistency, in the same design language as the rest of the app.

## Requirements

### Requirement: An exercise in the statistics shows its day
Where the statistics list exercises of different days in one list, every exercise row SHALL carry the rail of its day. Where exercises are grouped by day, the group SHALL carry the rail once and the rows none. The screen of a single exercise SHALL carry the rail of its day in the header.

#### Scenario: PRs rows carry the rail of their day
- **GIVEN** the exercise X of day A and the exercise Y of day B each reached a new maximum weight in the last 4 weeks
- **WHEN** the user opens "PRs"
- **THEN** the row of X shows a rail in the colour of A
- **AND** the row of Y shows a rail in the colour of B

#### Scenario: Progression groups carry the rail once
- **GIVEN** the active plan has the days A and B, each with two exercises and at least two trainings
- **WHEN** the user opens "Progression"
- **THEN** the group of A shows one rail in the colour of A and the group of B one in the colour of B
- **AND** the exercise rows inside the groups show no rail of their own

#### Scenario: Exercise screen carries the rail of its day
- **GIVEN** the exercise X of day A has at least two trainings
- **WHEN** the user opens X from "Progression"
- **THEN** the header shows a rail in the colour of A next to the name X

### Requirement: A trend is a number in the colour of its direction
The statistics SHALL show a trend as a number with its unit: green when the value rose, red when it fell. An unchanged value SHALL read "gleich" in a neutral tone. A trend SHALL NOT use a day colour.

#### Scenario: Rising, unchanged and falling values
- **GIVEN** against 4 weeks ago the best set of exercise X rose by 2,5 kg, that of Y is unchanged and that of Z fell by 2,5 kg
- **WHEN** the user opens "Progression"
- **THEN** the row of X shows "+2,5 kg" in green
- **AND** the row of Y shows "gleich" in a neutral tone
- **AND** the row of Z shows "−2,5 kg" in red

#### Scenario: More reps at the same weight is a rise
- **GIVEN** against 4 weeks ago the best set of exercise X has the same weight and 2 reps more
- **WHEN** the user opens "Progression"
- **THEN** the row of X shows "+2 Wdh" in green

### Requirement: Konsistenz shows its figures above the weeks
The screen "Konsistenz" SHALL show three figures in one bar above the weeks: the trainings of the last 7 days against the plan, the average per week, and the weeks that reached the plan. In the weeks a date with a training SHALL be a cell in the colour of the trained day, a training of another plan a grey cell, and "Aktive Erholung" a dark cell that does not count.

#### Scenario: Figures stand in one bar
- **GIVEN** the active plan has 5 days, the user trained 3 times in the last 7 days, on average 3,8 times per week, and reached 5 trainings in 2 of the last 12 weeks
- **WHEN** the user opens "Konsistenz"
- **THEN** the bar above the weeks shows "3/5" with "letzte 7 Tage", "3,8" with "Ø pro Woche" and "2/12" with "Wochen im Soll"

#### Scenario: Cells show which day was trained
- **GIVEN** the active plan has the days A and B, the user trained A last Monday, B last Tuesday and logged "Aktive Erholung" last Wednesday
- **WHEN** the user opens "Konsistenz"
- **THEN** the cell of last Monday shows the colour of A and the cell of last Tuesday the colour of B
- **AND** the cell of last Wednesday is dark and does not count as a training

#### Scenario: Training of another plan is grey
- **GIVEN** the plans P and Q exist, the user trained a day of Q 5 weeks ago and P is active
- **WHEN** the user opens "Konsistenz"
- **THEN** the cell of that date is grey
- **AND** the legend names it "Anderer Plan"
