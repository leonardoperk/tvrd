# workout-finish Specification

## Purpose

Leaving a training: discarding it, and what the finish screen shows after a training was saved.

## Requirements

### Requirement: Discarding a training asks first
The action to leave a training without saving SHALL read "Verwerfen". With at least one logged set it SHALL ask "Training verwerfen?" with the text "Alle Einträge dieses Trainings gehen verloren." and the answers "Weitermachen" and "Verwerfen". Without a logged set the training SHALL close without a question. A discarded training SHALL NOT be saved.

#### Scenario: Verwerfen asks when sets are logged
- **GIVEN** a training of day A is open with 2 logged sets
- **WHEN** the user taps "Verwerfen"
- **THEN** the question "Training verwerfen?" appears with the text "Alle Einträge dieses Trainings gehen verloren."
- **AND** it offers "Weitermachen" and "Verwerfen"

#### Scenario: Weitermachen keeps the training
- **GIVEN** a training of day A is open with 2 logged sets and the question "Training verwerfen?" shows
- **WHEN** the user taps "Weitermachen"
- **THEN** the training of A is open with its 2 logged sets

#### Scenario: Verwerfen in the question saves nothing
- **GIVEN** a training of day A is open with 2 logged sets and the question "Training verwerfen?" shows
- **WHEN** the user taps "Verwerfen"
- **THEN** Start shows A as the next training with "Training starten"
- **AND** "Konsistenz" shows no training for today

#### Scenario: Training without logged sets closes without a question
- **GIVEN** a training of day A is open and no set is logged
- **WHEN** the user taps "Verwerfen"
- **THEN** no question appears
- **AND** Start shows A as the next training with "Training starten"

### Requirement: The finish screen sums up the training
After a training is finished, the finish screen SHALL show "Training beendet", the name of the day, the date, and three figures: "Sets", "Dauer" in minutes and "Volumen" in kg. Its one action SHALL be "Zurück zum Start".

#### Scenario: Finish screen shows three figures
- **GIVEN** a training of day A ran for 24 minutes with 10 logged sets and a volume of 1.703 kg
- **WHEN** the user finishes the training
- **THEN** the finish screen shows "Training beendet", "A" and the date of today
- **AND** it shows "10" with "Sets", "24 min" with "Dauer" and "1.703 kg" with "Volumen"
- **AND** it shows no figure "Übungen"

#### Scenario: Zurück zum Start shows the training as done
- **GIVEN** the active plan has the days A, B, C and the finish screen of a training of A shows
- **WHEN** the user taps "Zurück zum Start"
- **THEN** Start shows the line "Heute trainiert: A"

### Requirement: The finish screen lists new maximum weights
Below the figures the finish screen SHALL list every exercise that reached a new maximum weight in this training, with that weight and the text "Neues Max. Gewicht". The list SHALL name the same exercises that the screen "PRs" then shows with a new entry for this training. Without a new maximum weight it SHALL show no list.

#### Scenario: New maximum weights are listed
- **GIVEN** the exercise X of day A has a maximum weight of 20 kg and the exercise Y of 30 kg
- **WHEN** the user finishes a training of A with X at 22,5 kg and Y at 30 kg
- **THEN** the finish screen lists X with "22,5 kg" and "Neues Max. Gewicht"
- **AND** it does not list Y

#### Scenario: No new maximum weight shows no list
- **GIVEN** the exercise X of day A has a maximum weight of 20 kg
- **WHEN** the user finishes a training of A with X at 20 kg
- **THEN** the finish screen shows the three figures and no list of exercises

#### Scenario: First training of an exercise is no new maximum weight
- **GIVEN** the exercise X of day A was never trained
- **WHEN** the user finishes a training of A with X at 15 kg
- **THEN** the finish screen does not list X
- **AND** the screen "PRs" shows X under "Übrige Bestwerte", not as a new maximum weight

### Requirement: A training added for a past day shows no duration
The finish screen of a training that was added for a past day SHALL show the date of that day and the figures "Sets" and "Volumen". It SHALL NOT show "Dauer", because none was measured.

#### Scenario: Finish screen of an added training has two figures
- **GIVEN** the user adds a training of day A for last Saturday and logs 10 sets
- **WHEN** the user finishes the training
- **THEN** the finish screen shows the date of last Saturday
- **AND** it shows "Sets" and "Volumen" and no "Dauer"
