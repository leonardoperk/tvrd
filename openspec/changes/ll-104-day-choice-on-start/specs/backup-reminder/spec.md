# Spec Delta

## MODIFIED Requirements

### Requirement: The reminder stays 3 seconds and blocks nothing
The reminder SHALL stay for 3 seconds and then go away by itself. It SHALL ask for no answer and SHALL NOT keep the user from starting a training. When the user leaves Start or opens "Tag wählen", the reminder SHALL go away at once.

#### Scenario: Reminder goes away after 3 seconds
- **GIVEN** Start shows the message "Backup fällig"
- **WHEN** 3 seconds have passed
- **THEN** Start shows no reminder

#### Scenario: Training starten works while the reminder shows
- **GIVEN** the active plan has the days A, B, C, day A is next and Start shows the message "Backup fällig"
- **WHEN** the user taps "Training starten"
- **THEN** the training of A opens
- **AND** no reminder shows over the training

#### Scenario: Reminder goes away when the user changes the tab
- **GIVEN** Start shows the message "Backup fällig"
- **WHEN** the user taps the tab "Statistik" within the 3 seconds
- **THEN** the Statistik tab shows no reminder

#### Scenario: Reminder goes away when the days open
- **GIVEN** the active plan has the days A, B, C and Start shows the message "Backup fällig"
- **WHEN** the user taps the name of the day within the 3 seconds
- **THEN** "Tag wählen" is open and no reminder shows over it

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
- **WHEN** the user taps "Training starten" within the 3 seconds, finishes the training and taps "Zurück zum Start"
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
