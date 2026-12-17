# Proposal

## Why

LL-99 "Backup-Hinweis nach N Trainings": all data of tvrd lives on one phone, and the app never says that a backup is due. The product owner's statement (2026-12-17): "Als tvrd user will ich in regelmäßigen zeitabständen daran erinnert werden, ein backup zu machen, damit meine Daten nicht verloren gehen." The backup sits folded in at the bottom of the Plan tab, so nothing brings it to mind.

## What Changes

- New: a backup reminder. When a backup is due, Start shows the message "Backup fällig".
- A backup is due 30 calendar days after the latest of three moments: the first training, the last tap on "Backup sichern", the last time the reminder was shown. Without a training nothing is due.
- A tap on "Backup sichern" starts the 30 days anew. "Backup laden" does not.
- The reminder shows only on Start, when Start comes into view: after the app was opened, after it came back from the background, after a training, or after another tab. It never shows over a training, and not while a training is paused: then it waits until that training is finished or discarded.
- It stays 3 seconds and then goes away. It blocks nothing: every control of Start works while it shows. When the user leaves Start, it is gone.
- It is the message at its usual place, with two signs: a dot before the text, because nobody asked for this message, and an arrow after it, because a tap leads somewhere. The arrow moves twice. The whole message is the tap.
- A tap on the reminder opens the Plan tab with "Erweitert" unfolded and "Backup sichern" in view. The tap itself saves nothing.
- The reminder counts as shown once it stood for its 3 seconds or was tapped. From then on it comes again after 30 days at the earliest, whether a backup was made or not. A reminder that was cut short, for example because the user started a training at once, comes again on the next visit to Start.
- The reminder never takes the place of another message, for example "Training verworfen" or one with "Rückgängig". It shows once that message has gone.
- The rule of the design language that texts carry no decoration is rewritten for messages: a message carries a sign only where the sign says something the words do not.
- Data saved before this change knows no backup date. For it the 30 days count from the first training, so the first reminder shows on the first visit to Start once that training lies 30 days back.
- Stored data gets two dates: the last backup and the last reminder. Data version 5, with a migration.

### Non-goals

- "backup reminder blocks next training" (product owner, 2026-12-17).
- "backup is being processed automatically" (product owner, 2026-12-17).
- "backup is being processed without clear user input" (product owner, 2026-12-17).
- "Backup laden" starting the 30 days anew (product owner, 2026-12-17: "nein das ist ja ein import und kein export").
- A reminder over a training (product owner, 2026-12-17: "so stören wir kein training durch eine mitteilung die nichts erzwingt").
- Counting trainings instead of days. The ticket title still says "nach N Trainings", the criteria count 30 days.
- A notification of the phone while the app is closed. The reminder exists only inside the app.
- Any change to what "Backup sichern" and "Backup laden" do with the file.

## Capabilities

### New Capabilities

- `backup-reminder`: the reminder that a backup is due: when it is due, where and how long it shows, what it looks like, where a tap leads, and what starts the 30 days anew.

### Modified Capabilities

- `design-language`: the requirement "Texts carry no emojis and no decoration" changes. A message may carry a dot and an arrow where they say something the words do not, as the backup reminder does.

## Impact

- `index.html`: the message (`showToast`) gets the reminder form, Start gets the check when it comes into view (`renderFocusHome`, the `visibilitychange` listener, the way back from a training), `exportData` records the date of the backup, `migrateDB` goes to version 5, the Plan tab can open with "Erweitert" unfolded.
- `docs/design-prototype.html`: the settled design (variant B, step 2 with the dot, text "Backup fällig", product owner 2026-12-17) is already in it, together with the block "Erweitert" of the Plan tab, which the prototype did not have.
- Stored data: the shape changes. Two new dates, version 4 to 5, migration in `migrateDB`, tests with data in the old shape.
- Precached assets do not change. `CACHE` in `sw.js` stays.
- Tests: new `tests/backup-reminder.spec.js`, a changed and a new test in `tests/design-language.spec.js`.
- Story map: the card "Auto-backup reminder after N sessions" moves from idea to done, and its wording changes to days. README: the passages on backup are checked.
- Logging is not touched. The way to the backup takes 3 taps and a scroll today (Plan tab, scroll to the end, "Erweitert", "Backup sichern"). From the reminder it takes 2 taps: the reminder, "Backup sichern".
