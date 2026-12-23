# backup-reminder Specification

## Purpose

The app reminds the user that a backup is due, so the data on the phone does not get lost. The reminder draws attention and nothing more: it asks for no answer and saves nothing by itself.

## Requirements

### Requirement: A backup is due 30 calendar days after the first training
A backup SHALL be due once 30 calendar days have passed since the latest of three days: the day of the first training, the day of the last tap on "Backup sichern", and the day the reminder was last shown. Calendar days SHALL count, not hours. Before that nothing SHALL be due. Without a saved training nothing SHALL be due.

#### Scenario: Reminder shows 30 days after the first training
- **GIVEN** the user finished the first training on 1 March at 20:00, never tapped "Backup sichern" and never saw the reminder
- **WHEN** the user opens the app on 31 March at 07:00
- **THEN** Start shows the message "Backup fällig"

#### Scenario: No reminder on day 29
- **GIVEN** the user finished the first training on 1 March, never tapped "Backup sichern" and never saw the reminder
- **WHEN** the user opens the app on 30 March
- **THEN** Start shows no reminder

#### Scenario: No training means no reminder
- **GIVEN** the active plan has the days A, B, C, the user logged "Aktive Erholung" on 1 March and never finished a training
- **WHEN** the user opens the app on 15 April
- **THEN** Start shows no reminder

### Requirement: A backup starts the 30 days anew
A tap on "Backup sichern" SHALL start the 30 days anew, counted from the day of the tap. "Backup laden" SHALL NOT start them anew: after loading, the dates saved in the loaded file SHALL hold, like all other data of that file.

#### Scenario: No reminder 30 days after the first training when a backup was made
- **GIVEN** the user finished the first training on 1 March and tapped "Backup sichern" on 20 March
- **WHEN** the user opens the app on 31 March
- **THEN** Start shows no reminder

#### Scenario: Reminder shows 30 days after the backup
- **GIVEN** the user finished the first training on 1 March and tapped "Backup sichern" on 20 March
- **WHEN** the user opens the app on 19 April
- **THEN** Start shows the message "Backup fällig"

#### Scenario: Backup after a reminder counts from the backup
- **GIVEN** the user finished the first training on 1 March, saw the reminder on 31 March and tapped "Backup sichern" on 5 April
- **WHEN** the user opens the app on 30 April
- **THEN** Start shows no reminder

#### Scenario: Backup laden does not start the 30 days anew
- **GIVEN** the user finished the first training on 1 March, tapped "Backup sichern" on 20 March and loaded that file through "Backup laden" on 10 April
- **WHEN** the user opens the app on 19 April
- **THEN** Start shows the message "Backup fällig"

#### Scenario: Backup file from before this change carries no dates
- **GIVEN** a backup file that was saved before this change, with a first training on 1 March
- **WHEN** the user loads it through "Backup laden" on 10 April and Start shows again
- **THEN** Start shows the message "Backup fällig"

### Requirement: Data from before this change counts from its first training
Data saved before this change knows neither a backup nor a reminder. For it the 30 days SHALL count from the day of its first training. Bringing such data to the new shape SHALL NOT change its trainings, plans or exercises.

#### Scenario: Old data with a first training long ago gets the reminder at once
- **GIVEN** data in the shape before this change with a first training on 1 March
- **WHEN** the user opens the app for the first time after the update, on 1 June
- **THEN** Start shows the message "Backup fällig"

#### Scenario: Old data with a recent first training waits its 30 days
- **GIVEN** data in the shape before this change with a first training on 20 May
- **WHEN** the user opens the app for the first time after the update, on 1 June
- **THEN** Start shows no reminder

#### Scenario: Old data keeps its trainings
- **GIVEN** data in the shape before this change with the days A, B, C and 3 trainings of A
- **WHEN** the user opens the app after the update and opens "Konsistenz"
- **THEN** "Konsistenz" shows the same 3 trainings of A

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
- **WHEN** the user finishes the training and taps "Zurück zum Start"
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

### Requirement: The reminder is a message with a dot and an arrow
The reminder SHALL be the message at its usual place with the text "Backup fällig", a dot before the text and an arrow after it. It SHALL carry no button. After the reminder has appeared, the arrow SHALL move to the right and back twice. With "Bewegung reduzieren" switched on in the phone, the arrow SHALL stand still.

#### Scenario: Reminder reads Backup fällig with a dot and an arrow
- **GIVEN** a backup is due
- **WHEN** the user opens the app
- **THEN** the message reads "Backup fällig"
- **AND** it shows a dot before the text and an arrow after it
- **AND** it shows no button

#### Scenario: Arrow moves twice
- **GIVEN** a backup is due
- **WHEN** the user opens the app and the message "Backup fällig" has appeared
- **THEN** the arrow of the message moves to the right and back twice

#### Scenario: Arrow stands still with reduced motion
- **GIVEN** a backup is due and "Bewegung reduzieren" is switched on in the phone
- **WHEN** the user opens the app
- **THEN** the message "Backup fällig" shows with its dot and its arrow
- **AND** the arrow does not move

### Requirement: A tap on the reminder leads to the backup
A tap anywhere on the reminder SHALL open the Plan tab with "Erweitert" unfolded and "Backup sichern" in view. The tap SHALL NOT save a backup.

#### Scenario: Tap opens the Plan tab at the backup
- **GIVEN** Start shows the message "Backup fällig"
- **WHEN** the user taps the message
- **THEN** the Plan tab is open
- **AND** "Erweitert" is unfolded and "Backup sichern" is in view without scrolling
- **AND** no reminder shows

#### Scenario: Tap saves nothing
- **GIVEN** Start shows the message "Backup fällig"
- **WHEN** the user taps the message
- **THEN** no file is saved
- **AND** no message "Backup exportiert" shows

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

### Requirement: The reminder does not replace another message
While another message shows, the reminder SHALL NOT take its place: that message SHALL stay for its time, with its way back if it has one. The reminder SHALL show once that message has gone, if Start is still in view and a backup is still due.

#### Scenario: Reminder waits until another message has gone
- **GIVEN** a backup is due, the Plan tab is in view and the message "Übung entfernt" with "Rückgängig" shows
- **WHEN** the user taps the tab "Start"
- **THEN** Start shows the message "Übung entfernt" with "Rückgängig"
- **AND** once that message has gone, Start shows the message "Backup fällig"
