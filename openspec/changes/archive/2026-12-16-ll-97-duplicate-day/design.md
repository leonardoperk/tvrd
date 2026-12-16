# Design

## Context

See proposal.md for the motivation. State of `index.html` that shapes the approach:

- One sheet, `modal-day`, serves "Neuer Tag" and "Tag bearbeiten". It has a title, the field "Name des Tages", the text button "Tag löschen" and one main action. `openDayModal` switches between the two states, `checkDayModal` disables the main action while the name is empty, `saveDayModal` adds or renames.
- A day is an object with `id`, `name`, `color` (a pool slot) and `exercises`, an array of ids. An id points to an exercise module or to a superset. Modules and supersets live outside the plan and are shared by every day that names them.
- A new day gets `freeDayColor(plan)`, the lowest free slot. A copied plan already copies days this way: new day ids, a new `exercises` array, the same module ids.
- Workouts hang on the day id. A day with a new id has no workouts.
- The day of a running or paused training has no pencil, and `showEditDayModal` refuses it as well.
- A plan with 7 days hides the row "Tag". `saveDayModal` checks the limit again before it adds.
- Day names are only checked for being empty. Two days of a plan can have the same name today.

The design was settled in `docs/design-prototype.html` on 2026-12-16, after a sheet of still variants (`docs/tag-kopieren-varianten.html`, not versioned). The product owner chose "1 B, 2a, 3b".

## Goals / Non-Goals

**Goals:**

- One rule for day names, used by all three sheet states, so "Neuer Tag", "Tag bearbeiten" and "Tag duplizieren" cannot drift apart.
- A copy that is built the way a copied plan builds its days, so a duplicated day and a day of a copied plan behave the same.
- No change to the stored shape.

**Non-Goals:**

- A way back from "Tag duplizieren" to "Tag bearbeiten". Closing the sheet leads to the Plan tab.
- A limit on the length of a day name.
- Cleaning up names in existing data.

## Decisions

### 1. The action sits in "Tag bearbeiten"

"Duplizieren" is a text button between "Tag löschen" and "Speichern". The header of a day stays as it is: pencil and arrow.

Product owner, 2026-12-16, criterion 1: "training days can be duplicated via user action (probably pen)". The three buttons fit in one line at 375 px: measured in the prototype at 99, 95 and 156 px.

Alternative considered: a control in the day header. LL-95 took "Tag löschen" out of the header to keep it calm, a new control there would undo that.

### 2. A second sheet with the name filled in

"Duplizieren" swaps the content of the open sheet to "Tag duplizieren": the field with the offered name and the main action "Duplizieren". Nothing is added until the main action is tapped. Closing the sheet leaves the plan as it was.

Product owner, 2026-12-16: his first proposal was the number alone ("mein vorschlag wäre versionszahlen hinten dran hängen. hast du elegeantere lösung?"). Both ways were drawn, A as one tap with the number and B as this second sheet. He chose B ("1 B, 2a, 3b"). He gave no reason.

The cost against A is one tap: 3 taps from the Plan tab instead of 2. Logging is not touched.

A name the user changed in "Tag bearbeiten" without saving is dropped when "Duplizieren" is tapped, as "Tag löschen" drops it. The offered name is built from the saved name of the day. Product owner, 2026-12-16: "wenn ich nicht speichere ist nicht gespeichert, ganz einfach. das beschriebene verhalten ist logisch."

The field is not focused when the sheet opens, as in "Tag bearbeiten". The offered name is valid, so the copy is one tap away and the keyboard does not cover the sheet. This is the agent's choice, the product owner has not been asked.

### 3. The offered name

The name of the source, a space and the smallest number from 2 up that gives a free name. A number at the end of the source name, set off by a space, is taken off first: "Push 2" gives the base "Push" and then "Push 3". A number without a space before it belongs to the name: "Push2" gives "Push2 2".

Product owner, 2026-12-16, on the rule as proposed ("Push" becomes "Push 2", the next copy "Push 3", a copy of "Push 2" becomes "Push 3" and not "Push 2 2", always the smallest free number from 2): "ja das passt".

A consequence of the rule: a day that is numbered by hand counts from its base too. In a plan with "Tag 1", "Tag 2", "Tag 3" a copy of "Tag 1" is offered "Tag 4". Put to the product owner at the sign-off on 2026-12-16: "das wäre eine zusätzliche logik, oder? wenn das geht gerne". It is no additional logic, the one rule gives this result.

### 4. Day names are unique within a plan

One function answers whether a name is taken: it trims the name, compares without regard to case, and looks at the days of the active plan except the day being edited. "Neuer Tag" and "Tag duplizieren" pass no day, so every day counts, the source included. The edited day is left out by its id, not by its name.

Product owner, 2026-12-16, criterion 4: "every training day must have unique name". On the scope: "wenn dann soll die regel generell sein: innerhalb eines planes muss jeder tagesname unique sein." On "Push" and "push" being the same name: "ja korrekt".

A copied plan is not affected: its days lie in another plan.

Alternative considered: the rule only for duplicating. It keeps the story small, but equal names stay possible through "Neuer Tag". Put to the product owner as a cost on 2026-12-16, he chose the general rule.

### 5. A taken name is said, an empty one is not

While the name is taken, the main action is disabled and the line "Diesen Namen gibt es im Plan schon." shows below the field. While the field is empty, the main action is disabled and nothing else shows, as today.

Product owner, 2026-12-16: chose variant 3b over 3a (disabled main action without a line). The reasoning put to him: an empty field explains the dead button, a typed name does not.

The line is one element in `modal-day`, hidden by default. Its style comes from the prototype: the existing `sheet-hint` with the addition `below`, which sets its distance to the field above and to the buttons below.

### 6. A full plan does not offer the action

With 7 days in the plan the button "Duplizieren" is not shown. It stays in the sheet and is hidden, the way "Tag löschen" is hidden in "Neuer Tag". The function that adds the copy checks the limit again, like `saveDayModal` does for a new day.

Product owner, 2026-12-16: "es können nur max 7 tage gleichzeitig in einem plan sein, 8ten tag kann man nicht anlegen, app erlaubt nicht". He chose variant 2a (button missing) over 2b (button visible, disabled). It follows his line of 2026-12-11 for the row "Tag": functions should need no description, and a control that does nothing would need one.

### 7. The copy

A new day object: a new id, the name from the field, `freeDayColor(plan)` and a new `exercises` array with the ids of the source. It is pushed to the end of `db.plan.days`. The sheet "Tag duplizieren" is set to the same colour slot before the copy exists, so the sheet and the copy cannot differ.

- End of the list: product owner, 2026-12-16, criterion 2: "when training day is duplicated, duplicated day is added to the bottom of day list".
- Colour: product owner, 2026-12-16: "die nächste freie farbe einfach". That is the rule for a new day, not the rule for a copied plan, where the days keep their colours because they lie in another plan.
- Same modules: the product rule "module identity". The same movement with the same parameters is one module with one history. Put to the product owner on 2026-12-16, no objection. Changing an exercise in the copy raises the existing question "In mehreren Tagen oder Plänen".
- A day of its own: product owner, 2026-12-16, criterion 3: "duplicated days have the same behavior as "normal days"". No workouts, a place in the rotation of suggested days. No code is needed for either, both follow from the new id and the position. On the start screen suggesting the copy when the last trained day was the last one of the plan, product owner, 2026-12-16: "korrekt".

### 8. Paused training

Nothing new. The day being trained has no pencil, so its sheet cannot be opened. The other days are editable today and stay so.

Product owner, 2026-12-16: "derzeit kann ich einen tag nicht bearbeiten wenn er "aktiv trainiert wird". dieses verhalten ist hier das gleiche".

### 9. The word is "Duplizieren"

The button, the sheet title and the message use "Duplizieren", "Tag duplizieren" and "Tag dupliziert".

Product owner, 2026-12-16, asked which word fits better: "was passt besser objektiv?" The agent's answer, not objected to: Apple's German iPhone guide separates the two words, its page is titled "Fotos und Videos auf dem iPhone duplizieren und kopieren". Duplicating puts a second one next to the first, copying is followed by pasting somewhere else. The action here creates the day at once. The product owner's statement and criteria say "duplicate" throughout. The evidence is one Apple page, no test with users.

The app says "Kopie" where a new plan starts from another plan. That stays: it is an option when creating, not an action on something that exists.

## Stored data

The shape does not change. A copy is a day object with the fields every day has. The key stays `tvrd_db`. `CURRENT_VERSION` stays as it is.

No migration. Existing equal names inside a plan stay until the user renames a day. Product owner, 2026-12-16, asked whether his data has two days with the same name in one plan: "nein hab ich nicht". Should such data exist, the sheet "Tag bearbeiten" of one of those days opens with the line showing, because another day has that name.

## Precached assets

None change. Only `index.html` is edited, so `CACHE` in `sw.js` is not bumped.

## Risks / Trade-offs

- [The keyboard on the iPhone covers the lower part of a sheet, and "Tag duplizieren" has its main action at the bottom] → The field is not focused on open. With the keyboard up after a tap into the field, the behaviour is the one of "Tag bearbeiten". Manual test on the iPhone, Playwright runs Chromium only.
- [Three buttons in one line get tight on a narrow screen or with larger text] → Checked at 375 px with the app's font sizes. Larger text is not checked, it goes into the manual test on the iPhone.
- [A long name plus a number overflows the day header] → The header truncates long names today, the copy is no different.
- [The rule for names blocks a save in data that already has equal names] → Only the name field is affected. "Tag löschen" and "Duplizieren" in that sheet stay available.

## Migration Plan

1. Merge to `main` deploys to tvrd.app. No data is changed on load.
2. The product owner tests on the iPhone: duplicate a day, change the offered name, try a taken name, check a plan with 7 days.
3. Rollback: revert the merge. Days created as copies are ordinary days and stay readable for the older code.
