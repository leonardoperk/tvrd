# Tasks

Every test is named exactly like its scenario and grouped under its requirement with `test.describe`. Run `npm test` before a task is checked off. The UI is ported from `docs/design-prototype.html`, not designed in `index.html`.

## 1. Stored data

- [x] 1.1 Raise `CURRENT_VERSION` to 5 and add the migration block to `migrateDB`: `lastBackupAt` and `lastBackupReminderAt` are set to `null` where they are missing, nothing else is touched, a second run changes nothing. Verify with the test "Old data keeps its trainings" in the new `tests/backup-reminder.spec.js`, which loads data in the shape of version 4.
- [x] 1.2 Add test helpers to `tests/helpers.js`: a fixed date per test through Playwright's clock, and data with a first training, a backup and a reminder on given days, in the new shape and in the shape of version 4. Verified by the test of 1.1 and the tests of group 2.

## 2. The reminder on Start

- [x] 2.1 Add one function that answers whether a backup is due: the first training is the earliest entry of the history with a `dayId`, over all plans. The reference is the latest of that day, `lastBackupAt` and `lastBackupReminderAt`. Due means 30 or more local calendar days after the reference. The 30 is a constant. Record the product owner's words from design.md (30 calendar days, a backup starts the days anew, a shown reminder starts the days anew) as code comments. Verified by the tests of 2.4.
- [x] 2.2 Port the reminder form of the message from the prototype into the block `DESIGN-EBENE 2026`: the modifier with the dot before the text and the arrow after it, the arrow that moves twice, no movement with reduced motion. The text is "Backup fällig", it stays 3 seconds, and `showToast` removes the modifier so the next message is a plain one. Record the product owner's words on the form from design.md as a code comment. Verified by the tests of 2.4 and 5.1.
- [x] 2.3 Show the reminder when Start comes into view while a backup is due: when the app loads, in `showScreen` for Start, and in the `visibilitychange` listener. Show nothing while a training is open or paused. Take the reminder away when the user leaves Start or a training opens. Record the product owner's words from design.md (only on Start, a paused training counts as a training) as code comments. Verified by the tests of 2.4.
- [x] 2.4 Add to `tests/backup-reminder.spec.js` the 3 tests of "A backup is due 30 calendar days after the first training", the 7 tests of "The reminder shows only on Start", the 3 tests of "The reminder stays 3 seconds and blocks nothing", the 3 tests of "The reminder is a message with a dot and an arrow", and the 2 remaining tests of "Data from before this change counts from its first training". Verify that all 18 pass.
- [x] 2.5 Let the reminder hold back while another message shows, and let it show a moment after that message has gone, if Start is still in view and a backup is still due. Record the reason from design.md as a code comment. Verify with the test of "The reminder does not replace another message".

## 3. Counting as shown

- [x] 3.1 Set `lastBackupReminderAt` when the 3 seconds of the reminder are over or when it is tapped, and at no other moment. A reminder that goes away earlier leaves the date untouched. Record the product owner's words from design.md (a reminder that was cut short comes again) as a code comment. Verify with the 5 tests of "Once shown, the reminder comes again after 30 days".

## 4. The tap and the backup

- [x] 4.1 Let a tap anywhere on the reminder open the Plan tab, unfold "Erweitert" and bring "Backup sichern" into view, after the tab was drawn. The tap saves nothing. Record the product owner's words from design.md (the tap leads to the unfolded block) as a code comment. Verify with the 2 tests of "A tap on the reminder leads to the backup".
- [x] 4.2 Let `exportData` set `lastBackupAt` and save before it builds the file, so the file carries its own date. `importData` stays as it is. Record the reasons from design.md (a backup starts the days anew, "Backup laden" does not, the file carries its date) as code comments. Verify with the 5 tests of "A backup starts the 30 days anew", which save a file through "Backup sichern" and load it through "Backup laden".

## 5. Design language

- [x] 5.1 Add the test "Message after the backup reminder carries no dot and no arrow" to `tests/design-language.spec.js` under "Texts carry no emojis and no decoration". The two tests that requirement already has stay as they are. Verify that all three pass.

## 6. Story map and README

- [x] 6.1 Check `docs/story-map.html` and `story-map.md`: the card "Auto-backup reminder after N sessions" moves from idea to done, its wording changes to 30 days, and the line "By pain" changes with it. Update both in this change and regenerate `docs/story-map.png`, because the content changes. Verify by opening the story map and reading the card.
- [x] 6.2 Check which passages of `README.md` speak of the backup or of what Start shows. If a text needs a change or the reminder needs a passage of its own, put the wording to the product owner and write it only after his go-ahead. Verify by naming the checked passages in the pull request.

## 7. Integration

- [x] 7.1 Run `npm test` and `openspec validate --all --strict`. Both pass.
- [x] 7.2 Verify the result by screenshot at 375 px width: the reminder on Start in the ready state, the reminder on Start after a training today, the Plan tab after the tap with "Erweitert" unfolded and "Backup sichern" in view, and Start with a paused training and no reminder.
- [x] 7.3 Owner task before the merge: the stored shape changes, so the product owner saves a backup on the iPhone with "Backup sichern" before the change goes live. Verified by his word, recorded in the ticket.

## Workflow follow-up

- Verify the change against its specs, then archive it. Spec, code and archive are separate commits.
- Open a pull request. The check `check` must pass.
- Merge only with the product owner's explicit go-ahead, as a merge commit, and only after the backup of 7.3.
- After the merge, verify tvrd.app with a cache-busting query.
- Owner task: the product owner tests on the iPhone. On his data the first reminder shows on the first visit to Start after the update. To check: the dot and the moving arrow are noticed, a tap leads to the Plan tab with "Backup sichern" in view, "Backup sichern" still saves the file, a tap on "Training starten" or "Aktive Erholung" does not hit the reminder by accident, and the reminder also shows when the app comes back from the background.
- After the test on the iPhone, LL-99 goes to Done.
