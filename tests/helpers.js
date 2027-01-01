// @ts-check
const { expect } = require('@playwright/test');

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * @typedef {{name?: string, sets?: number, reps?: string, step?: number, rest?: number}} ExSpec
 * An exercise of the catalogue. `reps` is the target ("8-10" or "10"), `rest` the pause in seconds.
 * @typedef {string | {ss: string[], sets?: number, rest?: number}} DayItem
 * An entry of a day: the key of an exercise, or a superset of several keys.
 * @typedef {string | {name: string, id?: string, color?: number, exercises?: DayItem[]}} DaySpec
 * A day: its name, or an object. Without `exercises` the day gets one exercise "Übung <name>".
 * `id` gives the day a key of its own: for a name with a space, or for two days with the same name.
 */

const exId = key => `ex-${key}`;
const ssId = keys => `ss-${keys.join('-')}`;

/**
 * One plan in test data. `days` are names ("A") or objects with a name and,
 * for version 4, an explicit colour slot.
 * @param {string} id
 * @param {string} name
 * @param {DaySpec[]} days
 * @param {number} version
 */
function makePlan(id, name, days, version) {
  return {
    id, name, createdAt: Date.now() - 100 * DAY_MS,
    days: days.map((d, i) => {
      const day = typeof d === 'string' ? { name: d } : d;
      const key = day.id || day.name;
      const exercises = day.exercises
        ? day.exercises.map(x => typeof x === 'string' ? exId(x) : ssId(x.ss))
        : [`${id}-e${key}`];
      const out = { id: `${id}-d${key}`, name: day.name, exercises };
      // Version 3 is the shape before the colour moved onto the day.
      if (version >= 4) out.color = day.color === undefined ? i : day.color;
      return out;
    }),
  };
}

/**
 * A database for the app. One active plan "P" and optional further plans.
 *
 * Exercises: a day without `exercises` has one exercise "Übung <day>". A day
 * with `exercises` names keys. A key is the exercise's name unless `exercises`
 * (the catalogue) gives another one, so the same key in two days is one
 * exercise that lies in two days, and two keys can share a name.
 *
 * History, newest first in the result:
 *   {day: 'A', daysAgo: 3}                                    three sets of 10 at 50 kg per exercise
 *   {day: 'A', daysAgo: 3, sets: {X: [[20, 10], [22.5, 8]]}}  weight and reps per set, per exercise key
 *   {day: 'A', daysAgo: 3, minutes: 77}                       with a duration
 *   {rest: true, daysAgo: 2}                                  "Aktive Erholung"
 *   {plan: 'p2', day: 'Q1', daysAgo: 35}                      a training of another plan
 *   {day: 'A', at: vienna('2026-03-01 20:00')}                at a moment instead of days ago
 *
 * Backup reminder: by default the data counts as backed up at `now`, so the
 * reminder stays out of every test that is not about it. A test about it
 * names `lastBackupAt` and `lastBackupReminderAt` itself (null: never), and
 * `now`, the moment the phone shows, when it sets the date of the page.
 * Version 4 is the shape before the two dates existed.
 *
 * @param {{
 *   days?: DaySpec[],
 *   exercises?: Record<string, ExSpec>,
 *   version?: number,
 *   history?: {day?: string, daysAgo?: number, at?: number, rest?: boolean, plan?: string, minutes?: number, sets?: Record<string, number[][]>}[],
 *   otherPlans?: {id: string, name: string, days: DaySpec[]}[],
 *   now?: number,
 *   lastBackupAt?: number | null,
 *   lastBackupReminderAt?: number | null,
 *   pausedDay?: string,
 *   openDay?: string,
 *   pausedAtSeconds?: number,
 *   pausedSets?: Record<string, number[][]>,
 * }} [opts]
 */
function makeDb({ days = ['A', 'B', 'C'], exercises: catalogue = {}, version = 5, history = [], otherPlans = [], now = Date.now(), lastBackupAt = now, lastBackupReminderAt = null, pausedDay, openDay, pausedAtSeconds = 600, pausedSets } = {}) {
  const specs = [{ id: 'p1', name: 'P', days }, ...otherPlans];
  const plans = specs.map(p => makePlan(p.id, p.name, p.days, version));
  const exercises = {};
  const supersets = {};
  const def = key => {
    const c = catalogue[key] || {};
    const out = { name: c.name || key, sets: c.sets || 3, targetReps: c.reps || '10', weightStep: c.step === undefined ? 2.5 : c.step };
    if (c.rest) out.restSeconds = c.rest;
    return out;
  };
  specs.forEach((spec, pi) => spec.days.forEach((d, di) => {
    const day = plans[pi].days[di];
    if (typeof d === 'string' || !d.exercises) {
      exercises[day.exercises[0]] = { name: `Übung ${day.name}`, sets: 3, targetReps: '10', weightStep: 2.5 };
      return;
    }
    d.exercises.forEach(x => {
      const keys = typeof x === 'string' ? [x] : x.ss;
      keys.forEach(k => { exercises[exId(k)] = def(k); });
      if (typeof x !== 'string') supersets[ssId(x.ss)] = { members: x.ss.map(exId), sets: x.sets || 3, restSeconds: x.rest || 60 };
    });
  }));
  // Exercises of the catalogue that lie in no day exist as well (to be added through the picker).
  Object.keys(catalogue).forEach(k => { if (!exercises[exId(k)]) exercises[exId(k)] = def(k); });

  const active = plans[0];
  const planOf = id => plans.find(p => p.id === id) || active;
  // The exercises of a day as the app trains them: supersets resolved, with the id the history uses.
  const flat = day => day.exercises.flatMap(id => supersets[id]
    ? supersets[id].members.map(m => ({ histId: `${id}:${m}`, ss: id, key: m.replace(/^ex-/, ''), d: exercises[m], sets: supersets[id].sets, rest: supersets[id].restSeconds }))
    : [{ histId: id, key: id.replace(/^ex-/, ''), d: exercises[id], sets: exercises[id].sets, rest: exercises[id].restSeconds }]);
  const defaultSets = () => [1, 2, 3].map(() => ({ reps: 10, weight: 50 }));
  const db = {
    version,
    exercises,
    plans: Object.fromEntries(plans.map(p => [p.id, p])),
    activePlanId: active.id,
    // newest first, as the app stores it
    history: history.map(h => ({ ...h, date: h.at === undefined ? now - h.daysAgo * DAY_MS : h.at })).sort((a, b) => b.date - a.date).map((h, i) => {
      const date = h.date;
      if (h.rest) return { id: `h${i}`, planId: active.id, dayId: null, dayName: 'Aktive Erholung', date, duration: 0, type: 'activeRest', exercises: [] };
      const plan = planOf(h.plan);
      const day = plan.days.find(d => d.name === h.day);
      if (!day) throw new Error(`history names day ${h.day}, which plan ${plan.id} does not have`);
      const entry = {
        id: `h${i}`, planId: plan.id, dayId: day.id, dayName: day.name, date,
        exercises: flat(day)
          .filter(x => !h.sets || h.sets[x.key])
          .map(x => ({
            exId: x.histId, ...(x.ss ? { ss: x.ss } : {}), name: x.d.name,
            sets: h.sets ? h.sets[x.key].map(([weight, reps]) => ({ reps, weight })) : defaultSets(),
          })),
      };
      if (h.minutes !== undefined) entry.duration = h.minutes * 60;
      return entry;
    }),
    draftWorkout: null,
  };
  if (Object.keys(supersets).length) db.supersets = supersets;
  // Version 5 added the two dates of the backup reminder.
  if (version >= 5) { db.lastBackupAt = lastBackupAt; db.lastBackupReminderAt = lastBackupReminderAt; }
  // A training in progress: paused by the user (pausedDay), or still open
  // when the app was closed (openDay), which the app opens again at once.
  if (pausedDay || openDay) {
    const day = active.days.find(d => d.name === (pausedDay || openDay));
    db.draftWorkout = {
      workoutState: {
        dayId: day.id, dayName: day.name, startTime: now - pausedAtSeconds * 1000, backlogDate: null,
        exercises: flat(day).map((x, i) => ({
          exId: x.histId, ...(x.ss ? { ss: x.ss } : {}), name: x.d.name,
          targetReps: x.d.targetReps, weightStep: x.d.weightStep || 2.5, restSeconds: x.rest || 90,
          // Default: the first exercise has two logged sets and one open, the
          // others are open. With pausedSets: exactly the named sets are logged.
          sets: pausedSets
            ? Array.from({ length: Math.max(x.sets, (pausedSets[x.key] || []).length) }, (_, n) => {
              const set = (pausedSets[x.key] || [])[n];
              return set ? { reps: set[1], weight: set[0], done: true } : { reps: '', weight: '', done: false };
            })
            : i === 0
              ? [
                { reps: 10, weight: 50, done: true },
                { reps: 8, weight: 55, done: true },
                { reps: '', weight: '', done: false },
              ]
              : Array.from({ length: x.sets }, () => ({ reps: '', weight: '', done: false })),
          lastSets: [],
        })),
      },
      timerSeconds: pausedAtSeconds, savedAt: now, paused: !!pausedDay, rest: null,
    };
  }
  return db;
}

/**
 * Writes the database before the app loads. Only once per tab, so a reload
 * keeps what the app saved in between.
 * @param {import('@playwright/test').Page} page
 * @param {object} db
 */
async function seed(page, db) {
  await page.addInitScript(data => {
    if (sessionStorage.getItem('tvrd_test_seeded')) return;
    localStorage.setItem('tvrd_db', data);
    sessionStorage.setItem('tvrd_test_seeded', '1');
  }, JSON.stringify(db));
}

/** @param {import('@playwright/test').Page} page @param {string} screen */
async function openTab(page, screen) {
  await page.locator(`#tabbar .tab[data-target="${screen}"]`).tap();
  await expect(page.locator(`#${screen}`)).toHaveClass(/active/);
}

/** Opens the app on Start with this database. @param {import('@playwright/test').Page} page @param {object} db */
async function openWith(page, db) {
  await seed(page, db);
  await page.goto('/');
  await expect(page.locator('body')).not.toHaveClass(/boot/);
}

/** The screen the user looks at. @param {import('@playwright/test').Page} page */
function screen(page) {
  return page.locator('.screen.active');
}

/** The bar of a paused training above the tabs. @param {import('@playwright/test').Page} page */
function pausedBar(page) {
  return page.locator('#mini');
}

/** The open training. @param {import('@playwright/test').Page} page */
function training(page) {
  return page.locator('#screen-workout.open');
}

/**
 * Opens the paused training through the bar above the tabs.
 * @param {import('@playwright/test').Page} page
 */
async function resumeTraining(page) {
  await pausedBar(page).tap();
  await expect(training(page)).toBeVisible();
}

/** The question of the app (two answers). @param {import('@playwright/test').Page} page */
function question(page) {
  return page.locator('#modal-confirm.on');
}

/**
 * Waits until nothing inside an element moves or grows any more. A size read
 * while a sheet or the question still opens is a size of the transition.
 * @param {import('@playwright/test').Locator} el
 */
function settled(el) {
  return el.evaluate(node => Promise.all(node.getAnimations({ subtree: true }).map(a => a.finished)));
}

/** The sheet that is open. @param {import('@playwright/test').Page} page */
function sheet(page) {
  return page.locator('.sheet-ov.on .sheet');
}

/** The message at the bottom. @param {import('@playwright/test').Page} page */
function message(page) {
  return page.locator('#toast.on:visible');
}

// ─── Backup reminder ─────────────────────────────────────────────────────────

/**
 * A moment in the time of the phone, which the config sets to Europe/Vienna:
 * vienna('2026-03-31 07:00'). Independent of the time zone the tests run in.
 * @param {string} s "YYYY-MM-DD HH:MM"
 */
function vienna(s) {
  for (const offset of ['+01:00', '+02:00']) {
    const d = new Date(`${s.replace(' ', 'T')}:00${offset}`);
    if (d.toLocaleString('sv-SE', { timeZone: 'Europe/Vienna' }).startsWith(s)) return d.getTime();
  }
  throw new Error(`no such moment in Vienna: ${s}`);
}

/**
 * Sets the date and time the phone shows. The clock stands still at that
 * moment, timers keep running. Holds for the page as it is and after a reload.
 * @param {import('@playwright/test').Page} page @param {string} s "YYYY-MM-DD HH:MM"
 */
async function setDate(page, s) {
  await page.clock.setFixedTime(vienna(s));
}

/** The backup reminder, while it shows. @param {import('@playwright/test').Page} page */
function reminder(page) {
  return message(page).filter({ hasText: 'Backup fällig' });
}

/**
 * Checks that no backup reminder shows at this moment. It does not wait: the
 * reminder goes away by itself after 3 seconds, so a check that waits for
 * "none" would also pass for a reminder that showed where it must not.
 * @param {import('@playwright/test').Page} page
 */
async function expectNoReminder(page) {
  expect(await reminder(page).count()).toBe(0);
}

/** Checks that no message shows at this moment, without waiting. @param {import('@playwright/test').Page} page */
async function expectNoMessage(page) {
  expect(await message(page).count()).toBe(0);
}

/**
 * Closes the app and opens it again: a reload. The data stays as the app saved it.
 * @param {import('@playwright/test').Page} page
 */
async function reopen(page) {
  await page.reload();
  await expect(page.locator('body')).not.toHaveClass(/boot/);
}

/**
 * Sends the app to the background and brings it back.
 * @param {import('@playwright/test').Page} page
 */
async function comeBack(page) {
  await page.evaluate(() => {
    const set = state => {
      Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    set('hidden');
    set('visible');
  });
}

/** "Backup sichern" in the Plan tab. @param {import('@playwright/test').Page} page */
function backupButton(page) {
  return page.locator('#screen-plan').getByText('Backup sichern', { exact: true });
}

/**
 * Saves a backup: Plan tab, "Erweitert", "Backup sichern". Returns the path of
 * the saved file.
 * @param {import('@playwright/test').Page} page
 */
async function saveBackup(page) {
  await openTab(page, 'screen-plan');
  await page.locator('#screen-plan').getByText('Erweitert', { exact: true }).tap();
  const saved = page.waitForEvent('download');
  await backupButton(page).tap();
  const file = await (await saved).path();
  await expect(message(page)).toHaveText('Backup exportiert');
  return file;
}

/**
 * Loads a backup through "Backup laden" in the Plan tab and waits until the
 * app has opened again with the loaded data.
 * @param {import('@playwright/test').Page} page
 * @param {string | {name: string, mimeType: string, buffer: Buffer}} file
 */
async function loadBackup(page, file) {
  await openTab(page, 'screen-plan');
  const loaded = page.waitForEvent('load');
  await page.locator('#screen-plan input[type="file"]').setInputFiles(file);
  await loaded;
  await expect(page.locator('body')).not.toHaveClass(/boot/);
}

/**
 * Finishes the open training: "Training beenden", then "Beenden". The app
 * closes the training and shows Start at once.
 * @param {import('@playwright/test').Page} page
 */
async function finishTraining(page) {
  await training(page).getByText('Training beenden', { exact: true }).tap();
  await sheet(page).getByText('Beenden', { exact: true }).tap();
  await expect(training(page)).toHaveCount(0);
  await expect(page.locator('#screen-home')).toHaveClass(/active/);
}

/**
 * Notes from now on which screens come into view and which messages show, also
 * those that are gone again at the next look. Returns a function that reads
 * the notes: {screens: ids, messages: texts}.
 * @param {import('@playwright/test').Page} page
 */
async function watchScreens(page) {
  await page.evaluate(() => {
    const seen = { screens: [], messages: [] };
    Object.assign(window, { tvrdTestSeen: seen });
    new MutationObserver(changes => changes.forEach(({ target, oldValue }) => {
      const el = /** @type {HTMLElement} */ (target);
      const had = name => (oldValue || '').split(' ').includes(name);
      if (el.matches('.screen.active') && !had('active')) seen.screens.push(el.id);
      if (el.matches('#toast.on') && !had('on')) seen.messages.push(el.innerText);
    })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  return () => page.evaluate('tvrdTestSeen');
}

/** The history as the app saved it, newest first. @param {import('@playwright/test').Page} page */
function savedHistory(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('tvrd_db') || '{}').history);
}

/**
 * Opens "Konsistenz" from Start, through the line above the week strip.
 * @param {import('@playwright/test').Page} page
 */
async function openKonsistenz(page) {
  await openTab(page, 'screen-home');
  await page.locator('#screen-home .h-week').tap();
  await expect(page.locator('#screen-kons')).toHaveClass(/active/);
}

/** The cell of today in "Konsistenz": the last one of the current week. @param {import('@playwright/test').Page} page */
function konsToday(page) {
  return page.locator('#kons-body .krow.cur > i').nth(6);
}

/**
 * How many days ago "last Saturday" was. The week strip shows today and the
 * six days before. On a Saturday the last one is no longer in it: the tests
 * then take the day before yesterday.
 */
const LAST_SATURDAY = (new Date().getDay() + 1) % 7 || 2;

/**
 * A date some days ago as the app writes it: long ("Samstag, 12. Dezember")
 * and short ("12. Dez.").
 * @param {import('@playwright/test').Page} page @param {number} ago
 */
function dateTexts(page, ago) {
  return page.evaluate(n => {
    const d = new Date(); d.setDate(d.getDate() - n);
    return {
      long: d.toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }),
      short: d.toLocaleDateString('de-AT', { day: 'numeric', month: 'short' }),
    };
  }, ago);
}

/** The cell of a date in the week strip on Start. @param {import('@playwright/test').Page} page @param {number} ago days ago, 0 is today */
function stripCell(page, ago) {
  return page.locator('#screen-home #strip > div').nth(6 - ago).locator('.cell');
}

/** Whether the cell of a date in the week strip is empty: it offers to add the day. @param {import('@playwright/test').Page} page @param {number} ago */
async function stripCellEmpty(page, ago) {
  return (await stripCell(page, ago).getAttribute('aria-label')) === 'Nachtragen';
}

/** The colour a rest day ("Aktive Erholung") has in the week strip. @param {import('@playwright/test').Page} page */
function restColour(page) {
  return page.evaluate(() => {
    const el = document.createElement('i');
    el.style.backgroundColor = 'var(--rest)';
    document.body.appendChild(el);
    const out = getComputedStyle(el).backgroundColor;
    el.remove();
    return out;
  });
}

/**
 * Taps the empty cell of a date in the week strip, which opens "Tag nachtragen".
 * @param {import('@playwright/test').Page} page @param {number} ago
 */
async function openBacklog(page, ago) {
  await stripCell(page, ago).tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Tag nachtragen');
}

/** The cell of a date in the current week of "Konsistenz". @param {import('@playwright/test').Page} page @param {number} ago */
function konsCell(page, ago) {
  return page.locator('#kons-body .krow.cur > i').nth(6 - ago);
}

/**
 * The colour the legend of "Konsistenz" gives "Aktive Erholung", or null when
 * the legend does not name it.
 * @param {import('@playwright/test').Page} page
 */
async function konsRestColour(page) {
  const entry = page.locator('#kons-body span', { hasText: 'Aktive Erholung' }).locator('i');
  return (await entry.count()) ? cellColour(entry.first()) : null;
}

/** The colour of a training of another plan in strip and weeks. */
const OTHER_PLAN = 'rgb(163, 170, 161)';

/**
 * Adds a day through the row "Tag" and the sheet "Neuer Tag".
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
async function addDay(page, name) {
  await page.locator('#plan-add-day').tap();
  await sheet(page).locator('input').fill(name);
  await sheet(page).getByText('Hinzufügen', { exact: true }).tap();
  await expect(dayCard(page, name)).toHaveCount(1);
}

/**
 * Opens the sheet "Tag bearbeiten" through the pencil in the header of the day.
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
async function editDay(page, name) {
  await openDay(page, name);
  await dayCard(page, name).getByLabel('Tag bearbeiten').tap();
  await expect(sheet(page)).toContainText('Tag bearbeiten');
}

/** The field "Name des Tages" of the open sheet. @param {import('@playwright/test').Page} page */
function dayNameField(page) {
  return sheet(page).getByLabel('Name des Tages');
}

/** The line that says a day name is taken. @param {import('@playwright/test').Page} page */
function nameTakenLine(page) {
  return sheet(page).getByText('Diesen Namen gibt es im Plan schon.', { exact: true });
}

/**
 * Whether the line that says a day name is taken shows below the field.
 * @param {import('@playwright/test').Page} page
 */
async function nameTakenLineIsBelowField(page) {
  // Both are measured once the sheet has come up: two readings while it
  // still moves would compare two different moments.
  await settled(sheet(page));
  const field = await dayNameField(page).boundingBox();
  const line = await nameTakenLine(page).boundingBox();
  return !!field && !!line && line.y >= field.y + field.height;
}

/**
 * A button the open sheet offers, by its word. Buttons the sheet does not
 * offer in its current state are left out.
 * @param {import('@playwright/test').Page} page @param {string} word
 */
function offered(page, word) {
  return sheet(page).getByRole('button', { name: word, exact: true });
}

/** The words of the buttons the open sheet offers, in order. @param {import('@playwright/test').Page} page */
function offeredActions(page) {
  return sheet(page).locator('.sheet-btns button:visible').allTextContents();
}

/**
 * Opens the sheet "Tag duplizieren": pencil of the day, then "Duplizieren".
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function openDuplicate(page, name) {
  await editDay(page, name);
  await offered(page, 'Duplizieren').tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Tag duplizieren');
}

/**
 * Duplicates a day under the offered name, which the test names in `as`.
 * @param {import('@playwright/test').Page} page @param {string} name @param {string} as
 */
async function duplicateDay(page, name, as) {
  await openDuplicate(page, name);
  await expect(dayNameField(page)).toHaveValue(as);
  await offered(page, 'Duplizieren').tap();
  await expect(sheet(page)).toHaveCount(0);
  await expect(dayCard(page, as)).toHaveCount(1);
}

/**
 * Deletes a day: "Tag bearbeiten", "Tag löschen", then "Löschen" in the question.
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
async function deleteDay(page, name) {
  await editDay(page, name);
  await sheet(page).getByText('Tag löschen', { exact: true }).tap();
  await question(page).getByText('Löschen', { exact: true }).tap();
  await expect(dayCard(page, name)).toHaveCount(0);
}

/**
 * Opens the plan list through the plan name under the title "Plan".
 * @param {import('@playwright/test').Page} page
 */
async function openPlanList(page) {
  await page.locator('#screen-plan .plan-sw').tap();
  await expect(sheet(page)).toContainText('Pläne');
}

/** The row of a plan in the plan list. @param {import('@playwright/test').Page} page @param {string} name */
function planRow(page, name) {
  return sheet(page).locator('.r:not(.add)').filter({ has: page.locator('.r-n', { hasText: new RegExp(`^${name}(Aktiv|\\d)`) }) });
}

/**
 * Opens a day in the Plan tab, so that its exercises show.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function openDay(page, name) {
  await segment(page, name).tap();
  await expect(dayCard(page, name).locator('.pday-b')).toBeVisible();
  // The card slides in. A tap in its first frames misses, as the touch ends the
  // slide and the card jumps to its place. Slow machines hit that moment.
  await settled(dayCard(page, name));
}

/**
 * Seeds the database, opens the Plan tab and opens one day.
 * @param {import('@playwright/test').Page} page @param {object} db @param {string} [day]
 */
async function openPlanDay(page, db, day = 'A') {
  await openPlanWith(page, db);
  await openDay(page, day);
}

/** The rows of the exercises of a day, single ones and those in a superset. @param {import('@playwright/test').Page} page @param {string} day */
function exRows(page, day) {
  return dayCard(page, day).locator('.pex');
}

/** The row of one exercise in a day. @param {import('@playwright/test').Page} page @param {string} day @param {string} name */
function exRow(page, day, name) {
  return exRows(page, day).filter({ has: page.locator('.pex-n', { hasText: new RegExp(`^${name}$`) }) });
}

/** Visible name, sets, reps and rest in table order. @param {import('@playwright/test').Page} page @param {string} day */
function exList(page, day) {
  return exRows(page, day).evaluateAll(rows => rows.map(row =>
    Array.from(row.querySelectorAll('.pex-n, .pb-c'), cell => cell.textContent.trim())));
}

/** The names of the exercises of a day, in order. @param {import('@playwright/test').Page} page @param {string} day */
function exNames(page, day) {
  return exRows(page, day).locator('.pex-n').allTextContents();
}

/**
 * Taps the row of an exercise, which opens "Übung bearbeiten".
 * @param {import('@playwright/test').Page} page @param {string} day @param {string} name
 */
async function editExercise(page, day, name) {
  await exRow(page, day, name).locator('.pex-n').tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Übung bearbeiten');
}

/**
 * Taps the row "Übung" of a day, which opens "Übung hinzufügen".
 * @param {import('@playwright/test').Page} page @param {string} day
 */
async function openAddExercise(page, day) {
  await dayCard(page, day).locator('.pday-foot .add').tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Übung hinzufügen');
}

/** The rows of the list "Übung hinzufügen", as texts. @param {import('@playwright/test').Page} page */
function pickRows(page) {
  return sheet(page).locator('.pick-list .r');
}

/**
 * Opens "Neue Übung" from the list "Übung hinzufügen".
 * @param {import('@playwright/test').Page} page
 */
async function openNewExercise(page) {
  await pickRows(page).first().tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Neue Übung');
}

/** A field of the open sheet by its label, e.g. "Name", "Sets", "Pause". @param {import('@playwright/test').Page} page @param {string} label */
function field(page, label) {
  return sheet(page).getByLabel(label, { exact: true });
}

/** The two fields of "Ziel Wdh". @param {import('@playwright/test').Page} page */
function repsFields(page) {
  return [sheet(page).getByLabel('Ziel Wdh von'), sheet(page).getByLabel('Ziel Wdh bis')];
}

/** An action of the open sheet by its word. @param {import('@playwright/test').Page} page @param {string} word */
function action(page, word) {
  return sheet(page).getByText(word, { exact: true });
}

/** The name of the day Start shows. @param {import('@playwright/test').Page} page */
function homeName(page) {
  return page.locator('#screen-home .h-name');
}

/** Opens "Tag wählen" through the name of the day on Start. @param {import('@playwright/test').Page} page */
async function openDays(page) {
  await homeName(page).tap({ timeout: 1500 });
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Tag wählen');
  await settled(sheet(page));
}

/** The row of a day in "Tag wählen". @param {import('@playwright/test').Page} page @param {string} name */
function dayRow(page, name) {
  return sheet(page).locator('.rows .r').filter({
    has: page.locator('.r-n', { hasText: new RegExp(`^(Empfohlen)?${name}$`) }),
  });
}

/** Chooses a day for Start: name, then the row of the day. @param {import('@playwright/test').Page} page @param {string} name */
async function pickDay(page, name) {
  await openDays(page);
  await dayRow(page, name).tap();
  await expect(sheet(page)).toHaveCount(0);
  await expect(homeName(page)).toHaveText(name);
}

/** Closes the open sheet by a tap beside it. @param {import('@playwright/test').Page} page */
async function closeSheet(page) {
  await page.locator('.sheet-ov.on').tap({ position: { x: 20, y: 20 } });
  await expect(sheet(page)).toHaveCount(0);
}

/**
 * Presses and holds the grip of an exercise until the app starts to pick
 * exercises for a superset.
 * @param {import('@playwright/test').Page} page @param {string} day @param {string} name
 */
async function holdGrip(page, day, name) {
  const box = await exRow(page, day, name).locator('.handle').boundingBox();
  if (!box) throw new Error(`exercise ${name} has no grip`);
  const f = await finger(page);
  await f.down(box.x + box.width / 2, box.y + box.height / 2);
  await expect(dayCard(page, day).locator('.pday-b.selecting')).toHaveCount(1);
  await f.up();
}

/**
 * The bracket that joins a row of the Plan tab to its superset: where the
 * thin line at the left of the block starts and ends, or null when the row
 * stands alone. Two rows with the same result are joined by one bracket.
 * @param {import('@playwright/test').Locator} row
 */
function bracketOf(row) {
  return row.evaluate(node => {
    for (let el = node; el && !el.classList.contains('pday-b'); el = el.parentElement) {
      const cs = getComputedStyle(el, '::before');
      if (cs.content !== 'none' && parseFloat(cs.width) > 0 && parseFloat(cs.width) <= 3 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        const box = el.getBoundingClientRect();
        return { top: Math.round(box.top + parseFloat(cs.top)), bottom: Math.round(box.bottom - parseFloat(cs.bottom)) };
      }
    }
    return null;
  });
}

/** The block of a superset in a day of the Plan tab. @param {import('@playwright/test').Page} page @param {string} day */
function supersetBlock(page, day) {
  return dayCard(page, day).locator('.ss-box');
}

/**
 * Opens "Superset bearbeiten" through the first line of the block.
 * @param {import('@playwright/test').Page} page @param {string} day
 */
async function editSuperset(page, day) {
  await supersetBlock(page, day).locator('.ss-box-h .eb').tap();
  await expect(sheet(page).locator('.sheet-t')).toHaveText('Superset bearbeiten');
}

/** The set rows of the open training that count as logged. @param {import('@playwright/test').Page} page */
function loggedSets(page) {
  return training(page).locator('.set.done');
}

/**
 * Whether a row is joined to its neighbour by the bracket of a superset: a
 * thin neutral line at its left.
 * @param {import('@playwright/test').Locator} row
 */
function hasBracket(row) {
  return row.evaluate(node => {
    const cs = getComputedStyle(node, '::before');
    return cs.content !== 'none' && parseFloat(cs.width) > 0 && parseFloat(cs.width) <= 3
      && cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
  });
}

/** @param {import('@playwright/test').Page} page @param {object} db */
async function openPlanWith(page, db) {
  await seed(page, db);
  await page.goto('/');
  await openTab(page, 'screen-plan');
}

/** @param {import('@playwright/test').Page} page */
function dayNames(page) {
  return page.locator('.seg-i[data-k]').evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label')));
}

function segment(page, name) {
  return page.locator('#seg').getByRole('button', { name, exact: true });
}

/** @param {import('@playwright/test').Page} page @param {string} name */
function dayCard(page, name) {
  return page.locator('#plan-days .pday').filter({
    has: page.locator('.pday-n', { hasText: new RegExp(`^${name}$`) }),
  });
}

/**
 * The colour slot (1 to 7) a day shows in the Plan tab, read from the card and
 * matched against the app's palette.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function colourOf(page, name) {
  const shown = await segment(page, name).evaluate(el => /** @type {HTMLElement} */ (el).style.getPropertyValue('--day').trim());
  // DAY_PALETTE is a top-level const of the app's script.
  const palette = await page.evaluate('DAY_PALETTE');
  return palette.indexOf(shown) + 1;
}

/**
 * A finger on the page, driven through the browser's input pipeline so that
 * scrolling and the app's touch listeners behave as on a phone.
 * @param {import('@playwright/test').Page} page
 */
async function finger(page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  let pos = { x: 0, y: 0 };
  return {
    async down(x, y) { pos = { x, y }; await send('touchStart', [pos]); },
    async moveTo(x, y, steps = 8) {
      const from = pos;
      for (let i = 1; i <= steps; i++) {
        pos = { x: from.x + (x - from.x) * i / steps, y: from.y + (y - from.y) * i / steps };
        await send('touchMove', [pos]);
        await page.waitForTimeout(16);
      }
    },
    async up() { await send('touchEnd', []); },
  };
}

/** @param {import('@playwright/test').Page} page @param {string} name */
async function headerPoint(page, name) {
  const box = await segment(page, name).boundingBox();
  if (!box) throw new Error(`day ${name} has no header`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Presses and holds the segment of a day until it lifts. Returns the finger, still down.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function hold(page, name) {
  const f = await finger(page);
  const p = await headerPoint(page, name);
  await f.down(p.x, p.y);
  await expect(page.locator('.seg-i.lift')).toHaveCount(1);
  return { ...f, x: p.x };
}

/**
 * Drag to the target slot. Earlier and later slots are now left and right.
 * @param {import('@playwright/test').Page} page
 * @param {Awaited<ReturnType<typeof hold>>} f
 * @param {'above' | 'below'} where @param {string} target
 */
async function dragTo(page, f, where, target) {
  const box = await segment(page, target).boundingBox();
  if (!box) throw new Error(`day ${target} is not visible`);
  const center = box.x + box.width / 2;
  expect(center < f.x ? 'above' : 'below').toBe(where);
  await f.moveTo(center, box.y + box.height / 2);
}

/** Waits until a drop has been applied and the Plan tab is rendered again. @param {import('@playwright/test').Page} page */
async function dropped(page) {
  await expect(page.locator('.seg-i.lift')).toHaveCount(0);
  await expect(page.locator('#seg.dragging')).toHaveCount(0);
}

/**
 * Hold a segment and drag it to an earlier or later position.
 * @param {import('@playwright/test').Page} page
 * @param {string} name @param {'above' | 'below'} where @param {string} target
 */
async function moveDay(page, name, where, target) {
  const f = await hold(page, name);
  await dragTo(page, f, where, target);
  await f.up();
  await dropped(page);
}

// ─── What the user sees ──────────────────────────────────────────────────────
// A scenario about colour is checked as colour: these helpers read what the
// browser paints, not class names. A test on a class would pass with broken styles.

/**
 * A CSS colour as the browser computes it, "rgb(200, 241, 53)".
 * @param {import('@playwright/test').Page} page @param {string} value
 */
function cssColour(page, value) {
  return page.evaluate(v => {
    const el = document.createElement('i');
    el.style.color = v;
    document.body.appendChild(el);
    const out = getComputedStyle(el).color;
    el.remove();
    return out;
  }, value);
}

/**
 * The colour of a place in the pool (1 to 7).
 * @param {import('@playwright/test').Page} page @param {number} slot
 */
async function poolColour(page, slot) {
  // DAY_PALETTE is a top-level const of the app's script.
  const palette = await page.evaluate('DAY_PALETTE');
  return cssColour(page, palette[slot - 1]);
}

/**
 * The colour of a day of the active plan, from the place the day stores.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function dayColour(page, name) {
  const hex = await page.evaluate(n => {
    // db and getDayColor are top-level bindings of the app's script.
    // eslint-disable-next-line no-undef
    const day = db.plan.days.find(d => d.name === n);
    // eslint-disable-next-line no-undef
    return day ? getDayColor(day.id) : null;
  }, name);
  if (!hex) throw new Error(`the active plan has no day ${name}`);
  return cssColour(page, hex);
}

/** All seven day colours. @param {import('@playwright/test').Page} page */
async function dayColours(page) {
  const palette = await page.evaluate('DAY_PALETTE');
  return Promise.all(palette.map(c => cssColour(page, c)));
}

const channels = c => (c.match(/[\d.]+/g) || []).map(Number);
const luminance = ([r, g, b]) => {
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

/**
 * The colours an element is painted with: its background colour and the stops
 * of a background gradient, as "rgb(r, g, b)" or "rgba(r, g, b, a)".
 * @param {import('@playwright/test').Locator} el
 */
async function paint(el) {
  const { color, image } = await el.evaluate(node => {
    const cs = getComputedStyle(node);
    return { color: cs.backgroundColor, image: cs.backgroundImage };
  });
  return [color, ...(image.match(/rgba?\([^)]*\)/g) || [])];
}

/**
 * The colour a filled element shows, or null when it is not filled. Filled
 * means: a bright, opaque area. Dark glass and a light veil are not filled.
 * With a gradient this is the stop that carries the plain colour.
 * @param {import('@playwright/test').Locator} el
 */
async function fillColour(el) {
  const solid = (await paint(el)).filter(c => {
    const ch = channels(c);
    return (ch.length < 4 || ch[3] === 1) && luminance(ch) > 0.2;
  });
  return solid.length ? solid[0] : null;
}

/** Whether an element is a filled area. @param {import('@playwright/test').Locator} el */
async function isFilled(el) {
  return (await fillColour(el)) !== null;
}

/**
 * The filled, visible controls inside a screen or sheet.
 * @param {import('@playwright/test').Locator} scope
 */
async function filledActions(scope) {
  const out = [];
  for (const el of await scope.locator('button, [role="button"], .btn-p').all()) {
    // An action carries a word. A cell of the week strip is a coloured square
    // without one: it says "trained on this date" and is no action.
    if (await el.isVisible() && (await el.innerText()).trim() && await isFilled(el)) out.push(el);
  }
  return out;
}

/**
 * The colour of the rail an element carries, or null when it has none of its own.
 * @param {import('@playwright/test').Locator} el
 */
async function railColour(el) {
  const rail = el.locator(':scope > .dr, :scope > * > .dr').first();
  if (!(await rail.count()) || !(await rail.isVisible())) return null;
  return rail.evaluate(node => getComputedStyle(node).backgroundColor);
}

/** The colour of a cell (week strip, weeks of Konsistenz, legend). @param {import('@playwright/test').Locator} el */
function cellColour(el) {
  return el.evaluate(node => getComputedStyle(node).backgroundColor);
}

/** Whether the outline of an element is dashed. @param {import('@playwright/test').Locator} el */
function isDashed(el) {
  return el.evaluate(node => {
    const cs = getComputedStyle(node);
    return [cs.borderTopStyle, cs.borderLeftStyle, cs.outlineStyle].includes('dashed');
  });
}

/** Whether a colour is neutral: white, grey or black, with or without transparency. @param {string} colour */
function isNeutral(colour) {
  const [r, g, b] = channels(colour);
  return Math.max(r, g, b) - Math.min(r, g, b) <= 12;
}

/** Whether a colour reads as red. @param {string} colour */
function isRed(colour) {
  const [r, g, b] = channels(colour);
  return r > 200 && g < 170 && b < 170 && r - Math.max(g, b) > 80;
}

/** The colour of the text of an element. @param {import('@playwright/test').Locator} el */
function textColour(el) {
  return el.evaluate(node => getComputedStyle(node).color);
}

module.exports = { segment,
  cssColour, poolColour, dayColour, dayColours, paint, fillColour, isFilled, filledActions,
  railColour, cellColour, isDashed, isNeutral, isRed, textColour,
  openWith, screen, pausedBar, training, loggedSets, hasBracket,
  resumeTraining, question, settled, sheet, message, finishTraining, watchScreens, savedHistory, openKonsistenz, konsToday, OTHER_PLAN,
  vienna, setDate, reminder, expectNoReminder, expectNoMessage, reopen, comeBack, backupButton, saveBackup, loadBackup,
  addDay, editDay, deleteDay, openPlanList, planRow,
  dayNameField, nameTakenLine, nameTakenLineIsBelowField, offered, offeredActions, openDuplicate, duplicateDay,
  LAST_SATURDAY, dateTexts, stripCell, stripCellEmpty, restColour, openBacklog, konsCell, konsRestColour,
  openDay, openPlanDay, exRows, exRow, exList, exNames, editExercise, openAddExercise, pickRows, openNewExercise,
  field, repsFields, action, homeName, openDays, dayRow, pickDay, closeSheet, holdGrip, supersetBlock, editSuperset, bracketOf,
  makeDb, seed, openTab, openPlanWith, dayNames, dayCard, colourOf, finger, headerPoint, hold, dragTo, dropped, moveDay };
