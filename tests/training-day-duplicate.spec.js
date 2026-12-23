// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const title = page => h.sheet(page).locator('.sheet-t');
const nameField = page => h.dayNameField(page);
const duplicate = page => h.offered(page, 'Duplizieren');
const line = page => h.nameTakenLine(page);
const pencil = (page, day) => h.dayCard(page, day).locator('.pday-h').getByLabel('Tag bearbeiten');

/**
 * What a day of the Plan tab holds, in order: the name of an exercise, or
 * "Superset: Z + W" for a superset.
 */
const contents = (page, day) => h.dayCard(page, day).locator('[data-ex-row]').evaluateAll(rows => rows.map(row =>
  row.classList.contains('ss-box')
    ? `Superset: ${[...row.querySelectorAll('.pex-n')].map(n => n.textContent).join(' + ')}`
    : row.querySelector('.pex-n').textContent));

/** The days of the plan as the app stores them, read after a reload. */
async function storedDayNames(page) {
  await page.reload();
  await h.openTab(page, 'screen-plan');
  return h.dayNames(page);
}

test.describe('Tag bearbeiten offers Duplizieren', () => {
  test('Tag bearbeiten offers Duplizieren', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDay(page, 'B');
    await pencil(page, 'B').tap();
    await expect(title(page)).toHaveText('Tag bearbeiten');
    // "Duplizieren" sits between "Tag löschen" and "Speichern"
    expect(await h.offeredActions(page)).toEqual(['Tag löschen', 'Duplizieren', 'Speichern']);
  });

  test('Duplizieren opens the sheet Tag duplizieren', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await duplicate(page).tap();
    await expect(title(page)).toHaveText('Tag duplizieren');
    await expect(nameField(page)).toBeVisible();
    // the main action is the only action of this sheet
    expect(await h.offeredActions(page)).toEqual(['Duplizieren']);
    expect(await h.isFilled(duplicate(page))).toBe(true);
    await expect(duplicate(page)).toBeEnabled();
    // the keyboard stays down: the offered name is valid as it is
    await expect(nameField(page)).not.toBeFocused();
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Unsaved name stays unsaved', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await nameField(page).fill('X');
    await duplicate(page).tap();
    await expect(title(page)).toHaveText('Tag duplizieren');
    await expect(nameField(page)).toHaveValue('B 2');
    await h.closeSheet(page);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
    expect(await storedDayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Closing the sheet adds no day', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'B');
    await h.closeSheet(page);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
    expect(await storedDayNames(page)).toEqual(['A', 'B', 'C']);
  });
});

test.describe('The copy lands at the end of the plan', () => {
  test('Duplizieren adds the copy at the end', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'A');
    await expect(nameField(page)).toHaveValue('A 2');
    await duplicate(page).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C', 'A 2']);
    await expect(h.dayCard(page, 'A 2').locator('.pday-b')).toBeVisible();
    await expect(h.segment(page, 'A 2')).toHaveAttribute('aria-current', 'true');
    await expect(h.message(page)).toContainText('Tag dupliziert');
    expect(await storedDayNames(page)).toEqual(['A', 'B', 'C', 'A 2']);
  });

  test('Copy contains the exercises of its source', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', 'Y', { ss: ['Z', 'W'] }] }, 'B', 'C'] }));
    await h.duplicateDay(page, 'A', 'A 2');
    await expect(h.segment(page, 'A 2')).toHaveAttribute('aria-current', 'true');
    expect(await contents(page, 'A 2')).toEqual(['X', 'Y', 'Superset: Z + W']);
    await expect(h.supersetBlock(page, 'A 2')).toBeVisible();
    await h.openDay(page, 'A');
    expect(await contents(page, 'A')).toEqual(['X', 'Y', 'Superset: Z + W']);
  });

  test('Name can be changed before duplicating', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'A');
    await expect(nameField(page)).toHaveValue('A 2');
    await nameField(page).fill('D');
    await duplicate(page).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C', 'D']);
    await expect(h.segment(page, 'D')).toHaveAttribute('aria-current', 'true');
    await expect(h.dayCard(page, 'D')).toBeVisible();
  });
});

test.describe('The copy is offered a name with a number', () => {
  /** Opens "Tag duplizieren" of one day of a plan and returns the offered name. */
  async function offeredName(page, days, source) {
    await h.openPlanWith(page, h.makeDb({ days }));
    await h.openDuplicate(page, source);
    return nameField(page).inputValue();
  }

  test('First copy is offered the number 2', async ({ page }) => {
    expect(await offeredName(page, ['A', 'B', 'C'], 'B')).toBe('B 2');
  });

  test('Next copy is offered the next free number', async ({ page }) => {
    expect(await offeredName(page, ['B', { name: 'B 2', id: 'B2' }, 'C'], 'B')).toBe('B 3');
  });

  test('Copy of a numbered day counts on', async ({ page }) => {
    expect(await offeredName(page, ['B', { name: 'B 2', id: 'B2' }, 'C'], 'B 2')).toBe('B 3');
  });

  test('A free number is offered again', async ({ page }) => {
    expect(await offeredName(page, ['B', { name: 'B 3', id: 'B3' }, 'C'], 'B')).toBe('B 2');
  });

  test('Day named with a number counts from its base', async ({ page }) => {
    const days = [{ name: 'Tag 1', id: 'T1' }, { name: 'Tag 2', id: 'T2' }, { name: 'Tag 3', id: 'T3' }];
    expect(await offeredName(page, days, 'Tag 1')).toBe('Tag 4');
  });
});

test.describe('The copy needs a free name', () => {
  test('Empty name cannot be duplicated', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'B');
    await nameField(page).fill('');
    await expect(duplicate(page)).toBeDisabled();
    await expect(line(page)).toBeHidden();
    // spaces only are no name either
    await nameField(page).fill('   ');
    await expect(duplicate(page)).toBeDisabled();
    await expect(line(page)).toBeHidden();
  });

  test('Taken name cannot be duplicated', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'B');
    await nameField(page).fill('C');
    await expect(duplicate(page)).toBeDisabled();
    await expect(line(page)).toBeVisible();
    expect(await h.nameTakenLineIsBelowField(page)).toBe(true);
  });

  test('Name of the source is taken', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openDuplicate(page, 'B');
    await nameField(page).fill('B');
    await expect(duplicate(page)).toBeDisabled();
    await expect(line(page)).toBeVisible();
    expect(await h.nameTakenLineIsBelowField(page)).toBe(true);
  });
});

test.describe('The copy is a day of its own', () => {
  test('Copy has no workouts of its own', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 1 }] }));
    await h.duplicateDay(page, 'A', 'A 2');
    await h.openTab(page, 'screen-overview');
    const row = name => page.locator('#screen-overview .day').filter({
      has: page.locator('.day-n', { hasText: new RegExp(`^${name}$`) }),
    });
    await expect(row('A 2')).toContainText('Noch kein Training');
    // the source keeps its training
    await expect(row('A')).toContainText('gestern');
  });

  test('Copy joins the rotation of suggested days', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'C', daysAgo: 1 }] }));
    await h.openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('A');
    await h.openTab(page, 'screen-plan');
    await h.duplicateDay(page, 'B', 'B 2');
    await h.openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('B 2');
  });

  test('Removing an exercise from the copy leaves the source unchanged', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', 'Y'] }, 'B', 'C'] }));
    await h.duplicateDay(page, 'A', 'A 2');
    await h.openDay(page, 'A 2');
    await h.editExercise(page, 'A 2', 'X');
    await h.action(page, 'Entfernen').tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.exNames(page, 'A 2')).toEqual(['Y']);
    await h.openDay(page, 'A');
    expect(await h.exNames(page, 'A')).toEqual(['X', 'Y']);
  });

  test('Exercise in the copy is the exercise of the source', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }, 'B', 'C'], exercises: { X: { rest: 60 } } }));
    await h.duplicateDay(page, 'A', 'A 2');
    await h.openDay(page, 'A 2');
    await h.editExercise(page, 'A 2', 'X');
    await expect(h.field(page, 'Pause')).toHaveValue('60');
    await h.field(page, 'Pause').fill('90');
    await h.action(page, 'Speichern').tap();
    await expect(title(page)).toHaveText('In mehreren Tagen oder Plänen');
    await expect(h.sheet(page).getByText('Diese Übung liegt in 2 Tagen. Soll die Änderung für alle gelten oder nur hier eine eigene Übung werden?', { exact: true })).toBeVisible();
  });
});

test.describe('Duplicating while a training is paused', () => {
  test('Day of the paused training cannot be duplicated', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await expect(pencil(page, 'B')).toHaveCount(0);
    await h.editDay(page, 'A');
    await expect(duplicate(page)).toBeVisible();
    await expect(duplicate(page)).toBeEnabled();
  });

  test('Another day can be duplicated while a training is paused', async ({ page }) => {
    // The paused training of B has two logged sets, 50 kg x 10 and 55 kg x 8, and one open set.
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await h.duplicateDay(page, 'A', 'A 2');
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C', 'A 2']);
    await h.resumeTraining(page);
    await expect(h.training(page).locator('.ex-n')).toHaveText(['Übung B']);
    await expect(h.training(page).locator('.set')).toHaveCount(3);
    const logged = h.loggedSets(page);
    await expect(logged).toHaveCount(2);
    await expect(logged.nth(0).locator('.step.kg .step-v')).toHaveValue('50');
    await expect(logged.nth(0).locator('.step.reps .step-v')).toHaveValue('10');
    await expect(logged.nth(1).locator('.step.kg .step-v')).toHaveValue('55');
    await expect(logged.nth(1).locator('.step.reps .step-v')).toHaveValue('8');
  });
});
