// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const title = page => h.sheet(page).locator('.sheet-t');
const save = page => h.action(page, 'Speichern');
const repsHint = page => h.sheet(page).getByText('Wdh bis muss größer sein als von.', { exact: true });

/** Opens "Neue Übung" for a day through the row "Übung" and the first row of the list. */
async function newExercise(page, day = 'A') {
  await h.openAddExercise(page, day);
  await h.openNewExercise(page);
}

/** Types name, sets and target reps into the open sheet. Leaves out what is undefined. */
async function fill(page, { name, sets, from, to }) {
  if (name !== undefined) await h.field(page, 'Name').fill(name);
  if (sets !== undefined) await h.field(page, 'Sets').fill(sets);
  const [lower, upper] = h.repsFields(page);
  if (from !== undefined) await lower.fill(from);
  if (to !== undefined) await upper.fill(to);
}

/** Removes an exercise of a day through its sheet. */
async function remove(page, day, name) {
  await h.editExercise(page, day, name);
  await h.action(page, 'Entfernen').tap();
  await expect(h.sheet(page)).toHaveCount(0);
}

/** The pause the sheet "Übung bearbeiten" shows for an exercise of a day. */
async function pauseOf(page, day, name) {
  await h.editExercise(page, day, name);
  const value = await h.field(page, 'Pause').inputValue();
  await h.closeSheet(page);
  return value;
}

/** The names the list "Übung hinzufügen" shows, in order. */
const pickNames = page => h.pickRows(page).locator('.r-n').evaluateAll(els => els.map(el => el.firstChild.textContent.trim()));

/** Opens "Übung hinzufügen" from "Superset bearbeiten" of the superset of a day. */
async function addToSuperset(page, day = 'A') {
  await h.editSuperset(page, day);
  await h.sheet(page).locator('.r.add').tap();
  await expect(title(page)).toHaveText('Übung hinzufügen');
}

/** Opens the sheet of X in A and changes "Pause" from 60 to 90, which asks for whom it counts. */
async function changePauseOfShared(page) {
  await h.openPlanDay(page, h.makeDb(shared));
  await h.editExercise(page, 'A', 'X');
  await h.field(page, 'Pause').fill('90');
  await save(page).tap();
  await expect(title(page)).toHaveText('In mehreren Tagen oder Plänen');
}

const xyz = { days: [{ name: 'A', exercises: ['X', 'Y', 'Z'] }] };
const oneX = { days: [{ name: 'A', exercises: ['X'] }], exercises: { X: { sets: 3, reps: '8-10', rest: 120 } } };
const superset = { days: [{ name: 'A', exercises: [{ ss: ['Y', 'Z'] }] }] };
const shared = {
  days: [{ name: 'A', exercises: ['X', 'Y'] }, { name: 'B', exercises: ['X', 'Z'] }],
  exercises: { X: { rest: 60 } },
};

test.describe('A tap on an exercise opens its sheet', () => {
  test('Tap on the row opens Übung bearbeiten', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(oneX));
    await h.exRow(page, 'A', 'X').locator('.pex-n').tap();
    await expect(title(page)).toHaveText('Übung bearbeiten');
    await expect(h.field(page, 'Name')).toHaveValue('X');
    await expect(h.field(page, 'Sets')).toHaveValue('3');
    const [lower, upper] = h.repsFields(page);
    await expect(lower).toHaveValue('8');
    await expect(upper).toHaveValue('10');
    await expect(h.field(page, 'Gewicht-Schritt')).toBeVisible();
    await expect(h.field(page, 'Pause')).toHaveValue('120');
    await expect(h.action(page, 'Entfernen')).toBeVisible();
    await expect(save(page)).toBeVisible();
  });

  test('Exercise row has no pencil and no cross', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', 'Y'] }] }));
    await expect(h.exRows(page, 'A')).toHaveCount(2);
    for (const name of ['X', 'Y']) {
      const row = h.exRow(page, 'A', name);
      await expect(row.locator('button, [role="button"], [aria-label]')).toHaveCount(0);
      // the row reads as its name and its value, nothing else
      await expect(row.locator('.pex-n')).toHaveText(name);
      await expect(row.locator('.pb-c')).toHaveText(['3', '10', /\d+\s*s/]);
    }
  });

  test('Exercise in a superset has no fields for sets and pause', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(superset));
    await h.editExercise(page, 'A', 'Y');
    await expect(h.field(page, 'Name')).toHaveValue('Y');
    const [lower, upper] = h.repsFields(page);
    await expect(lower).toBeVisible();
    await expect(upper).toBeVisible();
    await expect(h.field(page, 'Gewicht-Schritt')).toBeVisible();
    await expect(h.field(page, 'Sets')).toHaveCount(0);
    await expect(h.field(page, 'Pause')).toHaveCount(0);
    await expect(h.sheet(page).getByText('Sets und Pause gelten für das ganze Superset.', { exact: true })).toBeVisible();
  });

  test('Tap picks the exercise while a superset is being put together', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await h.holdGrip(page, 'A', 'X');
    const mark = name => h.exRow(page, 'A', name).locator('.sel svg');
    await expect(mark('X')).toHaveCSS('opacity', '1');
    await expect(mark('Y')).toHaveCSS('opacity', '0');
    await h.exRow(page, 'A', 'Y').locator('.pex-n').tap();
    await expect(mark('Y')).toHaveCSS('opacity', '1');
    await expect(mark('Z')).toHaveCSS('opacity', '0');
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.dayCard(page, 'A').getByText('Superset erstellen', { exact: true })).toBeEnabled();
  });
});

test.describe('Saving an exercise needs its required fields', () => {
  test('Name alone does not allow saving', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press' });
    // the app fills no required field on its own
    await expect(h.field(page, 'Sets')).toHaveValue('');
    await expect(h.repsFields(page)[0]).toHaveValue('');
    await expect(save(page)).toBeDisabled();
  });

  test('Name, sets and target reps allow saving', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '8', to: '10' });
    await save(page).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect((await h.exList(page, 'A')).pop()).toEqual(['Landmine Press', '3', '8-10', '90s']);
    await expect(h.message(page)).toHaveText('Übung angelegt');
  });

  test('Empty step and pause take the usual values', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '8', to: '10' });
    await expect(h.field(page, 'Gewicht-Schritt')).toHaveValue('');
    await expect(h.field(page, 'Pause')).toHaveValue('');
    await save(page).tap();
    await h.editExercise(page, 'A', 'Landmine Press');
    await expect(h.field(page, 'Gewicht-Schritt')).toHaveValue('2,5');
    await expect(h.field(page, 'Pause')).toHaveValue('90');
  });

  test('Emptied required field blocks saving an edit', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(oneX));
    await h.editExercise(page, 'A', 'X');
    await fill(page, { from: '', to: '' });
    await expect(save(page)).toBeDisabled();
    await h.closeSheet(page);
    expect(await h.exList(page, 'A')).toEqual([['X', '3', '8-10', '120s']]);
  });

  test('New exercise in a superset needs name and target reps', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(superset));
    await addToSuperset(page);
    await h.openNewExercise(page);
    await expect(save(page)).toBeDisabled();
    await fill(page, { name: 'Hammer Curl', from: '10', to: '12' });
    await expect(save(page)).toBeEnabled();
    await expect(h.field(page, 'Sets')).toHaveCount(0);
    await expect(h.field(page, 'Pause')).toHaveCount(0);
  });
});

test.describe('Target reps are numbers, and the upper value is greater than the lower', () => {
  test('Range is saved as from and to', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '8', to: '10' });
    await expect(repsHint(page)).toBeHidden();
    await save(page).tap();
    expect(await h.exList(page, 'A')).toContainEqual(['Landmine Press', '3', '8-10', '90s']);
  });

  test('Lower value alone is enough', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '10' });
    await expect(h.repsFields(page)[1]).toHaveValue('');
    await save(page).tap();
    expect(await h.exList(page, 'A')).toContainEqual(['Landmine Press', '3', '10', '90s']);
  });

  test('Upper value below the lower blocks saving', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '12', to: '8' });
    await expect(save(page)).toBeDisabled();
    await expect(repsHint(page)).toBeVisible();
  });

  test('Upper value equal to the lower blocks saving', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    await fill(page, { name: 'Landmine Press', sets: '3', from: '10', to: '10' });
    await expect(save(page)).toBeDisabled();
    await expect(repsHint(page)).toBeVisible();
  });

  test('Fields take digits only', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await newExercise(page);
    const [lower] = h.repsFields(page);
    // The field selects its content in a timer right after the focus. Typing at once can
    // overtake that timer on a busy machine: the selection then lands on the first digit and
    // the next key replaces it ("2" instead of "12"). So: tap, let that timer run, then type.
    // A timer set now runs after the one the focus has set.
    await lower.tap();
    await page.evaluate(() => new Promise(done => setTimeout(done, 0)));
    await lower.pressSequentially('1a-2');
    await expect(lower).toHaveValue('12');
  });

  test('Rule holds when an exercise is edited', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(oneX));
    await h.editExercise(page, 'A', 'X');
    await expect(save(page)).toBeEnabled();
    await fill(page, { to: '6' });
    await expect(save(page)).toBeDisabled();
    await expect(repsHint(page)).toBeVisible();
    await h.closeSheet(page);
    expect(await h.exList(page, 'A')).toEqual([['X', '3', '8-10', '120s']]);
  });
});

test.describe('Removing an exercise can be taken back', () => {
  test('Entfernen removes at once and offers Rückgängig', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await h.editExercise(page, 'A', 'Y');
    await h.action(page, 'Entfernen').tap();
    await expect(h.question(page)).toHaveCount(0);
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.exNames(page, 'A')).toEqual(['X', 'Z']);
    await expect(h.message(page)).toContainText('Übung entfernt');
    await expect(h.message(page).getByText('Rückgängig', { exact: true })).toBeVisible();
  });

  test('Rückgängig puts the exercise back at its place', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(xyz));
    await remove(page, 'A', 'Y');
    await expect(h.message(page)).toContainText('Übung entfernt');
    await h.message(page).getByText('Rückgängig', { exact: true }).tap();
    await expect(h.exRows(page, 'A')).toHaveCount(3);
    expect(await h.exNames(page, 'A')).toEqual(['X', 'Y', 'Z']);
    // it is stored: the day shows the same after the app is opened again
    await page.reload();
    await h.openTab(page, 'screen-plan');
    await h.openDay(page, 'A');
    expect(await h.exNames(page, 'A')).toEqual(['X', 'Y', 'Z']);
  });

  test('Removed exercise stays in the other day', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(shared));
    await remove(page, 'A', 'X');
    expect(await h.exNames(page, 'A')).toEqual(['Y']);
    await h.openDay(page, 'B');
    expect(await h.exNames(page, 'B')).toEqual(['X', 'Z']);
  });

  test('Removed exercise keeps its history', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y'] }],
      history: [
        { day: 'A', daysAgo: 10, sets: { X: [[30, 8]], Y: [[20, 8]] } },
        { day: 'A', daysAgo: 3, sets: { X: [[32.5, 8]], Y: [[20, 8]] } },
      ],
    }));
    await remove(page, 'A', 'X');
    expect(await h.exNames(page, 'A')).toEqual(['Y']);
    await h.openAddExercise(page, 'A');
    await h.pickRows(page).filter({ hasText: 'X' }).tap();
    expect(await h.exNames(page, 'A')).toEqual(['Y', 'X']);
    await h.openTab(page, 'screen-analytics');
    await page.locator('#screen-analytics').getByText('PRs · Max. Gewicht').tap();
    await expect(page.locator('#screen-prs')).toHaveClass(/active/);
    const row = page.locator('#prs-body .r').filter({ has: page.locator('.r-n', { hasText: /^X/ }) });
    await expect(row.locator('.r-v')).toHaveText('32,5kg');
  });

  test('Removing one of two exercises dissolves the superset', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(superset));
    await expect(h.supersetBlock(page, 'A')).toHaveCount(1);
    expect(await h.bracketOf(h.exRow(page, 'A', 'Z'))).not.toBeNull();
    await remove(page, 'A', 'Y');
    expect(await h.exList(page, 'A')).toEqual([['Z', '3', '10', '90s']]);
    await expect(h.dayCard(page, 'A').getByText('Superset', { exact: true })).toHaveCount(0);
    expect(await h.bracketOf(h.exRow(page, 'A', 'Z'))).toBeNull();
  });

  test('Rückgängig restores the superset', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(superset));
    await remove(page, 'A', 'Y');
    await expect(h.message(page)).toContainText('Übung entfernt');
    await h.message(page).getByText('Rückgängig', { exact: true }).tap();
    await expect(h.supersetBlock(page, 'A')).toHaveCount(1);
    expect(await h.supersetBlock(page, 'A').locator('.pex-n').allTextContents()).toEqual(['Y', 'Z']);
    const [y, z] = [await h.bracketOf(h.exRow(page, 'A', 'Y')), await h.bracketOf(h.exRow(page, 'A', 'Z'))];
    expect(y).not.toBeNull();
    expect(y).toEqual(z);
  });
});

test.describe('Adding an exercise goes through one list', () => {
  test('List offers Neue Übung first and the exercises not in the day', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }], exercises: { Y: {}, Z: {} } }));
    await h.dayCard(page, 'A').locator('.pday-foot').getByText('Übung', { exact: true }).tap();
    await expect(title(page)).toHaveText('Übung hinzufügen');
    await expect(h.sheet(page).getByPlaceholder('Übung suchen')).toBeVisible();
    expect(await pickNames(page)).toEqual(['Neue Übung', 'Y', 'Z']);
  });

  test('Tap on an exercise adds it at once', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }], exercises: { Y: { sets: 3, reps: '15-20' } } }));
    await h.openAddExercise(page, 'A');
    const row = h.pickRows(page).filter({ hasText: 'Y' });
    await expect(row).toContainText('3×15-20');
    await row.tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.exList(page, 'A')).toEqual([['X', '3', '10', '90s'], ['Y', '3', '15-20', '90s']]);
    await expect(h.message(page)).toHaveText('Übung hinzugefügt');
  });

  test('Search narrows the list', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }], exercises: { 'Cable Row': {}, 'Hammer Curl': {}, 'Upright Row': {} } }));
    await h.openAddExercise(page, 'A');
    expect(await pickNames(page)).toEqual(['Neue Übung', 'Cable Row', 'Hammer Curl', 'Upright Row']);
    await h.sheet(page).getByLabel('Übung suchen').fill('row');
    expect(await pickNames(page)).toEqual(['Neue Übung', 'Cable Row', 'Upright Row']);
  });

  test('Search without a hit says so', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }], exercises: { 'Cable Row': {}, 'Hammer Curl': {} } }));
    await h.openAddExercise(page, 'A');
    await h.sheet(page).getByLabel('Übung suchen').fill('xyz');
    expect(await pickNames(page)).toEqual(['Neue Übung']);
    await expect(h.sheet(page).getByText('Kein Treffer für „xyz".', { exact: true })).toBeVisible();
  });

  test('Nothing left to add says so', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', 'Y'] }] }));
    await h.openAddExercise(page, 'A');
    expect(await pickNames(page)).toEqual(['Neue Übung']);
    await expect(h.sheet(page).getByText('Keine weiteren Übungen vorhanden.', { exact: true })).toBeVisible();
  });

  test('Same name with different values is told apart', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }],
      exercises: { D1: { name: 'Dips', rest: 120 }, D2: { name: 'Dips', rest: 60 } },
    }));
    await h.openAddExercise(page, 'A');
    expect(await pickNames(page)).toEqual(['Neue Übung', 'Dips', 'Dips']);
    const rows = h.pickRows(page).filter({ hasText: 'Dips' });
    await expect(rows.filter({ hasText: 'Pause 120 s' })).toHaveCount(1);
    await expect(rows.filter({ hasText: 'Pause 60 s' })).toHaveCount(1);
  });
});

test.describe('Adding an exercise to a superset', () => {
  test('Exercise is added to the superset', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ ...superset, exercises: { W: {} } }));
    await addToSuperset(page);
    // the way back to "Superset bearbeiten" sits in the title
    await expect(title(page).getByLabel('Zurück')).toBeVisible();
    await h.pickRows(page).filter({ hasText: 'W' }).tap();
    await expect(title(page)).toHaveText('Superset bearbeiten');
    expect(await h.sheet(page).locator('.rows .r:not(.add) .r-n').allTextContents()).toEqual(['Y', 'Z', 'W']);
  });

  test('List for a superset offers no supersets', async ({ page }) => {
    const db = h.makeDb({ days: [{ name: 'A', exercises: [{ ss: ['Y', 'Z'] }] }, { name: 'B', exercises: [{ ss: ['U', 'V'] }] }] });
    await h.openPlanDay(page, db);
    await addToSuperset(page);
    const names = await pickNames(page);
    expect(names).toEqual(['Neue Übung', 'U', 'V']);
    expect(names.filter(n => /Superset|\+/.test(n))).toEqual([]);
  });
});

test.describe('An exercise in several days says so when it is edited', () => {
  test('Sheet says in how many days the exercise lies', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb(shared));
    // the row carries no mark: it reads like the row of an exercise of one day
    const rowOf = name => h.exRow(page, 'A', name);
    await expect(rowOf('X').locator('.pex-n')).toHaveText('X');
    await expect(rowOf('X').locator('.pb-c')).toHaveText(['3', '10', /\d+\s*s/]);
    expect(await rowOf('X').locator('svg:visible').count()).toBe(await rowOf('Y').locator('svg:visible').count());
    await h.editExercise(page, 'A', 'X');
    await expect(h.sheet(page).getByText('Liegt in 2 Tagen.', { exact: true })).toBeVisible();
  });

  test('Changed pause asks for whom it counts', async ({ page }) => {
    await changePauseOfShared(page);
    await expect(h.sheet(page).getByText('Diese Übung liegt in 2 Tagen. Soll die Änderung für alle gelten oder nur hier eine eigene Übung werden?', { exact: true })).toBeVisible();
    expect(await h.sheet(page).locator('button').allTextContents()).toEqual(['Für alle ändern', 'Nur hier (neue Übung)', 'Abbrechen']);
  });

  test('Für alle ändern changes the exercise in every day', async ({ page }) => {
    await changePauseOfShared(page);
    await h.action(page, 'Für alle ändern').tap();
    await expect(h.message(page)).toHaveText('In allen Tagen aktualisiert');
    expect(await pauseOf(page, 'A', 'X')).toBe('90');
    await h.openDay(page, 'B');
    expect(await pauseOf(page, 'B', 'X')).toBe('90');
  });

  test('Nur hier makes an exercise of its own', async ({ page }) => {
    await changePauseOfShared(page);
    await h.action(page, 'Nur hier (neue Übung)').tap();
    await expect(h.message(page)).toHaveText('Als eigene Übung angelegt');
    await h.editExercise(page, 'A', 'X');
    await expect(h.field(page, 'Pause')).toHaveValue('90');
    await expect(h.sheet(page).getByText(/Liegt in/)).toHaveCount(0);
    await h.closeSheet(page);
    await h.openDay(page, 'B');
    expect(await pauseOf(page, 'B', 'X')).toBe('60');
  });

  test('Abbrechen changes nothing', async ({ page }) => {
    await changePauseOfShared(page);
    await h.action(page, 'Abbrechen').tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await pauseOf(page, 'A', 'X')).toBe('60');
    await h.openDay(page, 'B');
    expect(await pauseOf(page, 'B', 'X')).toBe('60');
  });

  test('New name alone does not ask', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['Face Pull', 'Y'] }, { name: 'B', exercises: ['Face Pull', 'Z'] }] }));
    await h.editExercise(page, 'A', 'Face Pull');
    await h.field(page, 'Name').fill('Face Pull am Seil');
    await save(page).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.question(page)).toHaveCount(0);
    expect(await h.exNames(page, 'A')).toEqual(['Face Pull am Seil', 'Y']);
    await h.openDay(page, 'B');
    expect(await h.exNames(page, 'B')).toEqual(['Face Pull am Seil', 'Z']);
  });
});
