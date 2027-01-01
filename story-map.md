# TVRD · User Story Map
Status quo · Dec 2026 · interactive version: [docs/story-map.html](docs/story-map.html)

**Design principle:** Execution mode (Start Training → Log Training → Finish & Review) is optimized for zero friction and minimal decisions. Tracking is a cost, not the goal. Plan mode (Set Up Plan, Track Progress, Manage Data) is deliberately rougher: I rarely reconfigure, so it gets built out only as real needs surface.

Legend: ✅ solved · ⚠️ partially solved / bug · 💡 not yet · 🚫 by design: not built

**Pain 0–5:** how much a missing piece hurts right now. Everything has to earn its place: whether it gets built is a separate call, but at 4 or 5 it usually does. **Needs** names what has to exist first.

**By pain:** Cloud sync 2–3 · Notes 2 · RPE 2 · Reminders 0 · Share summary 0

---

## 1. Set Up Plan
*Deliberately rough: expert-tier planning lives here as gaps*

As a user, I want to **set up a training plan** in order to structure my workouts.

**"I want to configure a day: add exercises, name it, tweak the details."**
- ✅ Create / rename / delete training day
- ✅ Add exercise with sets, target reps, weight step & rest duration
- ✅ Tap an exercise to edit or remove it. Removing it from a day keeps its history and can be undone right away
- ✅ Drag to reorder exercises within a day (a superset moves as one block, its exercises reorder only inside it)
- ✅ Tap a number or swipe between days. Each day lists sets, reps and rest in columns
- ✅ Hold a day number and drag it sideways. The suggested next day and the statistics follow the new order at once
- ✅ A day keeps its colour wherever it moves. A plan holds at most 7 days: a week is one cycle

**"I want to reuse an exercise in another day without typing it in again."**
- ✅ Exercises are modules: a searchable picker adds an existing one to another day, history stays shared
- ✅ An exercise used in several days says so when you open it. Changing its sets, reps, step or rest asks: everywhere, or its own exercise here
- ✅ A pure rename applies everywhere and never splits the history

**"I want to pair exercises I do back to back, without rest in between."**
- ✅ Create a superset: long-press an exercise's drag handle, pick 2 or more. Differing sets or rest are asked once, bundled
- ✅ Superset is its own module: reusable across days, fork question when edited while shared
- ✅ Superset shows as one bracketed block in the plan: tap to edit, add/remove exercises, dissolve

**"I want to activate a new plan when my focus changes, without losing old history."**
- ✅ Several plans, exactly one active. Switch with one tap; a new plan starts empty or as a copy, history stays intact
- 🚫 Periodization across plans as a feature of its own. Plans are built from modules, so running them one after another already is the periodization (working hypothesis, see README)

**"I want to duplicate or template a day instead of re-entering everything."**
- ✅ Duplicate a training day from its edit sheet. The copy lands at the end of the plan under a numbered name that can be changed first, with the same exercises as modules

---

## 2. Start Training

As a user, I want to **know what's next and get moving with zero decisions** in order to not lose time or momentum.

**"I don't want to pick a day every time. Just tell me what's next and let me start."**
- ✅ Focus View (Home): shows the next suggested day directly, no picking required
- ✅ Suggestion is self-healing: recomputed from whichever day was actually last trained, no manual reset
- ✅ Direct "Training starten" from Focus View, one tap into the workout
- ✅ Day's exercises on home in one list, a long one scrolls in place. A bracket joins the exercises of a superset
- ✅ Rolling 7-day activity strip, colored by training day type, always filled (never blank at week start)
- ✅ Today's status on home: a quiet line says "trained" or "active rest logged" when applicable

**"If I want to see everything or train something different, that should be one tap away."**
- ✅ Tap the name of the day on Focus View: all days in a sheet, each with its colour, when it was last trained and "Empfohlen" on the suggested one
- ✅ Tap a day and Focus View shows it, ready to start. The choice lasts until a training is finished, at most for the day
- 🚫 Training reminders / push notifications. The app doesn't nag, I open it when I train · Pain 0

**"I forgot to log a day and want to add it afterwards."**
- ✅ Tap an empty day in the week strip: log a past training (no live timer, saved to that date) or Active Rest
- ✅ One entry per day: a day that already has one can't be backfilled twice

**"I want to pick up where I left off if I had to stop mid-session."**
- ✅ Draft-resume takes priority on Focus View whenever an interrupted workout exists
- ✅ Resume restores timer + all entered values
- ✅ Discard by opening the draft and tapping "Verwerfen", no separate button

**"Some days I'm not training. I still want that to count without pretending it was a workout."**
- ✅ Active Rest: one tap on Focus View logs today as recovery, and it can be undone right away. Shows in the week strip and the heatmap, never counts as a training, stays out of PRs and progression

---

## 3. Log Training

As a user, I want to **log every set quickly and accurately, with minimal friction** in order to have a reliable record without it feeling like a chore.

**"I want to know what I lifted last time. No separate reference line, just already in the field."**
- ✅ Inputs pre-filled with last session's values on start: reference and starting point in one

**"I want to enter reps and weight fast. Tapping +/- is easier than typing during a workout."**
- ✅ Reps ±1 stepper: standard input for every exercise, no special-cased modes
- ✅ Weight stepper (exercise-defined increment, e.g. 2.5 kg for dumbbells, 5 kg for cables)
- ✅ Direct numeric input also available
- ✅ Every set starts pre-filled and counts as logged. Same values need no tap at all. Unlogged is the exception and shows dashed

**"I want to rest between sets without losing my phone or my train of thought."**
- ✅ One rest rail per exercise, along the right side of its sets. One tap starts the rest, the rail empties like an hourglass. Duration configurable per exercise
- ✅ Remaining rest also sits in the header. Tap the rail or the header to stop early. At zero: vibration, the rail turns red
- ✅ No rest timer when backfilling a past day
- ✅ Screen stays awake during the workout (Wake Lock, re-engages after backgrounding)

**"I want to run a superset as one flow."**
- ✅ One block, rounds alternate the exercises, one rest rail for the block, rest only after the round
- ✅ Superset exercises keep their own history, labelled "· Superset" in PRs and progression

**"I want to know instantly when I hit a personal record."**
- ✅ A new max weight is marked "PR" on the set, once per exercise

**"I don't want to lose everything if I accidentally close the app mid-workout."**
- ✅ Auto-save draft on every value change
- ✅ Self-correcting timer (survives backgrounding)
- ✅ Abandon confirmation if sets have been logged
- ✅ Finishing takes two taps: end, then confirm. One tap used to end workouts by accident
- 💡 Notes per session or per exercise · Pain 2
- 🚫 RPE (Rate of Perceived Exertion): standard in strength apps, not needed for how I train, and it costs a tap per set. Has to earn its place. · Pain 2

---

## 4. Finish & Review

As a user, I want to **end my session and be back on Start at once** in order to be done when the training is done.

**"I want to see the key numbers (time, volume, sets) in one clean view."**
- ✅ "Beenden" saves and leads straight back to Start, which says what was trained today. No summary in between
- ✅ Sets, duration and volume of a training stand in its detail, one tap on its day in the week strip
- ✅ Uncommitted sets filtered out, only real work is counted

**"I want to share my session or save a screenshot to show progress."**
- 💡 Share / export session summary · Pain 0

---

## 5. Track Progress

As a user, I want to **see if I'm getting stronger over time** in order to stay motivated and train with purpose.

**"I want to look back at past sessions to remember what I did."**
- ✅ Every session opens from the consistency heatmap or the home week strip. No separate history list
- ✅ Tap a trained day in the home week strip to jump straight to that session

**"I want to know my all-time best weight per exercise."**
- ✅ PRs: max weight per exercise, newest first. New in the last four weeks on top

**"I want a chart that shows whether my lifts are going up over time."**
- ✅ Stats overview: progression summary, new PRs in the last four weeks, consistency at a glance
- ✅ Progression: each exercise's best set today against four weeks ago, filterable by up, same and down
- ✅ Tap an exercise for its detail: max-weight chart with PRs marked, best value, last ten sessions
- ✅ A module's chart runs across plans: the periodization lives in the modules, so the cycle stays visible after a plan switch

**"I want to see how consistently I'm training, broken down by day, so I stay accountable."**
- ✅ Konsistenz: 12-week heatmap, color-coded by training day type with a legend
- ✅ Distinct neutral color for Aktive Erholung entries
- ✅ Trainings per week against the plan: last 7 days, average per week, weeks on target

---

## 6. Manage Data

As a user, I want my **training history to always be there** in order to never lose months of logged workouts.

**"I want the app to save everything automatically. I shouldn't have to think about it."**
- ✅ Auto-save to localStorage on every change (stable key: `tvrd_db`, never changes)
- ✅ Versioned schema with sequential migrations, currently v5: v2 moved exercises into a shared module catalog, v3 added plans, v4 stores each day's colour on the day, v5 adds the dates of the last backup and the last backup reminder. Old backups get migrated on import
- ✅ Custom domain `tvrd.app`: bookmark / URL changes no longer look like data loss
- ✅ Works offline (service worker: fresh page when online, last cached version when not)

**"I want to back up my data and restore it if something goes wrong."**
- ✅ JSON export (dated backup file), tucked away under Plan → Erweitert
- ✅ JSON import with validation + migration
- ✅ Backup reminder: every 30 days without a backup, a short message on Start leads to the backup. It shows for 3 seconds, never over a training, and saves nothing by itself

**"I want my data to follow me if I get a new phone."**
- 💡 Cloud sync: data tied to account, not device (e.g. Supabase) · Pain 2–3 · Needs: user accounts
- 🚫 User management & accounts: I'm the only user. Would add if a friend wants to try it, or once cloud sync earns its place.
