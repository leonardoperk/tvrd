# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- The app stores no date of a backup today. `exportData` builds the file from `db` and shows "Backup exportiert". Whether the file was kept, the app cannot know: it only knows that "Backup sichern" was tapped.
- The app has one message (`#toast`, `showToast`). Without "Rückgängig" it stays 2.2 seconds and does not react to a tap. A new message replaces the one that shows.
- Start comes into view on three paths: when the app loads (`renderFocusHome` at the end of the script, unless an open training is resumed), through `showScreen('screen-home')` (tab, way back, "Zurück zum Start", after discarding), and when the app comes back from the background (the `visibilitychange` listener, which skips an open training).
- A training entry in `db.history` carries a `dayId`, a rest day does not. An open training is `workoutState`, a paused one is `db.draftWorkout.paused`.
- "Backup sichern" sits in the Plan tab under "Erweitert", folded in. `renderPlan` draws it folded every time.

## Goals / Non-Goals

**Goals:**

- One place decides whether a backup is due, and one place shows the reminder.
- The reminder reuses the message, so no second layer for notices appears in the app.
- The dates travel with the data, so a restored phone knows when the last backup was.

**Non-Goals:**

- Finding out whether the saved file still exists.
- A reminder that arrives while the app is closed.
- A setting for the number of days. It is 30, as a constant.

## Decisions

### Product decisions of the product owner (all 2026-12-17)

- **30 calendar days, counted from the first training.** "hätte gesagt wir haben eine einfache logik: erster training startet den zyklus und dann immer alle 30 kalendertage."
- **A backup starts the days anew.** "doch natürlich. manuell ausgelöstet backup ändert den zyklus logisch."
- **A shown reminder starts the days anew, a fixed grid does not hold.** Asked whether the next 30 days count from the day the reminder was shown: "ja klar, war impliziert." Without a backup the reminder comes "erst wieder nach 30 tagen".
- **"Backup laden" does not count.** "nein das ist ja ein import und kein export"
- **Data without a backup date gets the first reminder at once.** "ja korrekt, falls kein backup in der zeit gemacht wurde." The app has never stored a backup, so for data from before this change the condition always holds.
- **Opening the app means both a fresh start and coming back from the background.** Confirmed: "korrekt".
- **Only on Start, never over a training.** "lass es uns so machen, dass die meldung nur im home screen kommt. wenn derzeit etwas laufend ist (training) kommt die meldung erst dann, wenn der user 'auf natürlichem wege' wieder zum home screen kam. so stören wir kein training durch eine mitteilung die nichts erzwingt."
- **A paused training counts as a training.** Asked whether the reminder shows on Start while a training is paused, with the proposal to let it wait until the training is finished or discarded: "ganz genau, hast du richtig verstanden".
- **A reminder that was cut short comes again.** Asked whether a reminder counts as shown when the user starts a training within the 3 seconds, with the proposal to let it come again until it stood for 3 seconds or was tapped once: "bin bei dir, so machen wir es." The reason given with the proposal: the app is mostly opened to train at once, and the reminder would otherwise be gone for 30 days before it was read.
- **The form: the message at the bottom, the whole area is the tap (variant B).** "mir gefällt variante B, allerdings muss der user klar erkennen, dass da eine neue notiifcation ist." The bottom was kept over the top because the thumb is nearer. The aim: "will eine elegante lösung. wir machen auf etwas aufmerksam, mehr nicht."
- **A dot and an arrow that moves twice (step 2 with the dot).** "2 mit punkt bitte". The dot says the message is new, the arrow says a tap leads somewhere.
- **Text "Backup fällig".** Chosen as text 2 from the sheet of variants.
- **The tap leads to the unfolded block.** "aufgeklappt - wir führen den user direkt dort hin wo er hin muss und alles ist vorbereitet"

### Technical decisions

- **Two dates in `db`: `lastBackupAt` and `lastBackupReminderAt`**, each a timestamp or `null`. They live in `tvrd_db` like all data. Alternative: a separate localStorage key. Rejected, all data lives under `tvrd_db`, and a separate key would not travel with a backup.
- **The first training is the earliest entry in `db.history` with a `dayId`**, over all plans, including a training that was added for a past day. It is read from the history each time and not stored. Alternative: store the date once. Rejected, the history already holds it and a stored copy could drift from it.
- **Due is a comparison of local calendar days**: the reference is the latest of the three days, and a backup is due when today lies 30 or more calendar days after it. The time of day does not count. Alternative: 30 times 24 hours. Rejected, the product owner said calendar days, and a training in the evening would move the reminder past a morning visit.
- **The reminder counts as shown when its 3 seconds are over or when it is tapped.** `lastBackupReminderAt` is set at that moment, not when it appears. Whatever takes it away earlier (another screen, a training that opens, another message) leaves the date untouched, so it shows again: on the next visit to Start, or on Start itself once the other message has gone.
- **`exportData` sets `lastBackupAt` and saves before it builds the file**, so the file carries its own date. A phone restored from that file counts its 30 days from that backup. Alternative: set the date after the file was built. Rejected, the restored data would then claim no backup exists and remind at once.
- **`importData` stays as it is: the file replaces all data, the two dates included.** A file from before this change has no dates and is migrated, so its 30 days count from its first training. This follows the text the Plan tab shows today: "Import überschreibt alle vorhandenen Daten." Alternative: keep the dates of the phone across an import. Rejected, the dates would then describe data that is no longer there.
- **One function decides and shows**, called on the three paths on which Start comes into view. It does nothing while a training is open or paused. It is not called from `renderFocusHome`, because Start is redrawn for many reasons that are not "came into view", for example after "Aktive Erholung".
- **The reminder is the message with a modifier**: same element, same place, 3 seconds, a tap handler on the whole element. `showToast` removes the modifier, so the next message is a plain one. Leaving Start (`showScreen` with another screen, or a training that opens) hides it.
- **The reminder does not replace another message, it waits for it.** Found while building (2026-12-17): the app has one message, and discarding a training says "Training verworfen" at the moment Start comes into view. The scenario "Reminder shows after the training is discarded" and that message can only both hold if the reminder comes after it. So while another message shows, the reminder holds back, and it shows a moment after that message has gone, if Start is still in view and nothing else changed. The same holds for a message with "Rückgängig" that is still up when the user comes to Start: replacing it would take the way back with it. No scenario named this case at the sign-off. It was put to the product owner with the hand-over of the build, with the proposal to add one. His answer (2026-12-17): "ok weiß nicht wieso aber passt du schätzt das ein nicht ich". He left the judgement to the agent, so the requirement "The reminder does not replace another message" and its scenario were added after the first sign-off.
- **The tap opens the Plan tab and then unfolds "Erweitert"** and scrolls it into view, after `renderPlan` has drawn the tab.
- **Reduced motion**: the movement of the arrow is switched off through `prefers-reduced-motion`. The dot stays, so the message still says "new".

### Stored data

The shape changes. `CURRENT_VERSION` goes from 4 to 5. The migration adds `lastBackupAt: null` and `lastBackupReminderAt: null` where they are missing and touches nothing else. It is idempotent. `loadDB` keeps the raw copy under `tvrd_db_pre_v5` before it migrates, as for every version.

### Precached assets

None changes. `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [The reminder lies over the line "Aktive Erholung" and on the lower edge of "Training starten" for 3 seconds, and its whole area is a tap] → A tap that misses leads to the Plan tab and loses nothing. Whether it happens in practice shows in the test on the phone.
- [The app cannot tell whether the saved file was kept] → The tap on "Backup sichern" counts. The reminder says "due", it does not claim a backup exists.
- [A reminder that is cut short every time keeps coming on every visit to Start] → It ends as soon as it stood for 3 seconds or was tapped once. Until then it costs nothing, it asks for no answer.
- [Tests need fixed dates] → Playwright's clock sets the date per test. The tests so far do not use it.

## Migration Plan

The migration runs on the first load after the merge. Before the merge the product owner exports a backup on the phone. Going back means loading that file: it is in version 4 and is migrated again.
