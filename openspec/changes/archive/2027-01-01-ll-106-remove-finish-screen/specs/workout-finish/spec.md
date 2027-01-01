# Spec Delta

## ADDED Requirements

### Requirement: Finishing a training requires confirmation
"Training beenden" SHALL ask "Training beenden?" and show the number of logged sets. "Weiter trainieren" SHALL leave the training open without saving it to history. Only "Beenden" SHALL finish it.

#### Scenario: Continue after tapping finish by accident
- **GIVEN** day A is open with 2 logged sets
- **WHEN** the user taps "Training beenden"
- **THEN** "Training beenden?" shows "2 Sets werden gespeichert.", "Beenden" and "Weiter trainieren"
- **AND** tapping "Weiter trainieren" leaves A open with both sets and no new history entry

### Requirement: Saving returns directly to Start
After "Beenden" the app SHALL save the training once for its training date and show Start immediately. There SHALL be no intermediate screen, completion message or record announcement. A due backup reminder SHALL remain independent of finishing.

#### Scenario: Save today's training and see the next day
- **GIVEN** a plan with A, B and C and a training of A today with 2 logged sets and one unlogged set
- **WHEN** the user confirms with "Beenden"
- **THEN** Start immediately shows B and "Heute trainiert: A" without a completion message
- **AND** after reopening the app today's history contains one training of A with the 2 logged sets and no paused training remains

#### Scenario: A record stays available under PRs
- **GIVEN** exercise X previously reached 20 kg and today's training of A includes 22,5 kg for X
- **WHEN** the user confirms with "Beenden"
- **THEN** Start appears directly without a record announcement
- **AND** "PRs" lists the new maximum of 22,5 kg for X

#### Scenario: A first weight stays among the other best values
- **GIVEN** today's training of A is the first with exercise X at 15 kg and X has no earlier entries
- **WHEN** the user confirms with "Beenden"
- **THEN** Start appears directly and "PRs" shows X under "Übrige Bestwerte" without a new record

#### Scenario: A backdated training belongs to its original date
- **GIVEN** today is Wednesday with no training and the user is adding A for Monday of this week
- **WHEN** the user confirms with "Beenden"
- **THEN** Start appears directly with Monday marked for A and Wednesday still empty
- **AND** no "Heute trainiert" line or completion message appears

#### Scenario: A backdated entry leaves today's training visible
- **GIVEN** today is Wednesday, B was trained today and the user is adding A for Monday of this week
- **WHEN** the user confirms with "Beenden"
- **THEN** Start immediately shows "Heute trainiert: B" and Monday is marked for A

## REMOVED Requirements

### Requirement: The finish screen sums up the training
**Reason**: The owner removed the intermediate summary.
**Migration**: None. Saved sessions stay in history.

### Requirement: The finish screen lists new maximum weights
**Reason**: Start opens without an announcement.
**Migration**: None. Records remain under "PRs".

### Requirement: A training added for a past day shows no duration
**Reason**: The separate summary for a past day also disappears.
**Migration**: None. No duration is measured for backdated sessions.
