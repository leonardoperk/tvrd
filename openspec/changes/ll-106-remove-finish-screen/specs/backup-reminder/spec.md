# Spec Delta

## MODIFIED Requirements

### Requirement: The reminder shows only on Start
The reminder SHALL show when Start comes into view while a backup is due: after the app was opened, after it came back from the background, after a training, and after another tab. It SHALL NOT show on another tab, SHALL NOT show over a training and SHALL NOT show while a training is paused.

#### Scenario: Reminder shows when the app comes back from the background
- **GIVEN** the user finished the first training on 1 March and the app has been in the background since 30 March with Start in view
- **WHEN** the user brings the app back on 31 March
- **THEN** Start shows the message "Backup fällig"

#### Scenario: No reminder over an open training
- **GIVEN** a backup is due and the app was closed while a training of day A was open
- **WHEN** the user opens the app
- **THEN** the training of A shows
- **AND** no reminder shows

#### Scenario: Reminder shows after the training is finished
- **GIVEN** a backup is due and a training of day A is open
- **WHEN** the user finishes the training
- **THEN** Start shows the message "Backup fällig"

#### Scenario: No reminder while a training is paused
- **GIVEN** a backup is due and a training of day A is paused
- **WHEN** the user opens the app
- **THEN** Start shows "Training pausiert"
- **AND** no reminder shows

#### Scenario: Reminder shows after the training is discarded
- **GIVEN** a backup is due and a training of day A is open with 2 logged sets
- **WHEN** the user taps "Verwerfen" and answers the question "Training verwerfen?" with "Verwerfen"
- **THEN** Start shows the message "Backup fällig"

#### Scenario: No reminder on another tab
- **GIVEN** a backup is due and the app is in the background with the Statistik tab in view
- **WHEN** the user brings the app back
- **THEN** the Statistik tab shows no reminder

#### Scenario: Reminder shows when the user comes to Start from another tab
- **GIVEN** a backup is due and the Statistik tab is in view
- **WHEN** the user taps the tab "Start"
- **THEN** Start shows the message "Backup fällig"

### Requirement: Once shown, the reminder comes again after 30 days
The reminder SHALL count as shown once it stood for its 3 seconds or was tapped. From then on the next one SHALL be due 30 calendar days later at the earliest, whether a backup was made or not. A reminder that went away before that SHALL NOT count as shown and SHALL show again the next time Start comes into view.

#### Scenario: Reminder does not show twice on the same day
- **GIVEN** the reminder stood on Start for its 3 seconds today
- **WHEN** the user opens the Statistik tab and then taps the tab "Start"
- **THEN** Start shows no reminder

#### Scenario: Tapped reminder counts as shown
- **GIVEN** Start shows the message "Backup fällig"
- **WHEN** the user taps the message after 1 second and then taps the tab "Start"
- **THEN** Start shows no reminder

#### Scenario: Reminder that was cut short comes again
- **GIVEN** the active plan has the days A, B, C, day A is next and Start shows the message "Backup fällig"
- **WHEN** the user taps "Training starten" within the 3 seconds and finishes the training
- **THEN** Start shows the message "Backup fällig"

#### Scenario: Next reminder comes 30 days after the last one
- **GIVEN** the user finished the first training on 1 March, saw the reminder on 31 March and never tapped "Backup sichern"
- **WHEN** the user opens the app on 30 April
- **THEN** Start shows the message "Backup fällig"

#### Scenario: Late reminder moves the next one
- **GIVEN** the user finished the first training on 1 March and saw the reminder for the first time on 20 April
- **WHEN** the user opens the app on 1 May
- **THEN** Start shows no reminder

#### Scenario: Reminder cut short by the days comes again
- **GIVEN** Start showed the message "Backup fällig" and it went away because the user opened "Tag wählen"
- **WHEN** the user closes the sheet, opens the Statistik tab and then taps the tab "Start"
- **THEN** Start shows the message "Backup fällig"
