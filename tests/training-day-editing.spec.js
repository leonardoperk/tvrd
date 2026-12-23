// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const nameField = page => h.sheet(page).getByLabel('Name des Tages');
const action = (page, word) => h.sheet(page).getByText(word, { exact: true });
const header = (page, day) => h.dayCard(page, day).locator('.pday-h');
const pencil = (page, day) => header(page, day).getByLabel('Tag bearbeiten');
const openNewDay = async page => {
  await page.locator('#plan-add-day', { hasText: /^Tag$/ }).tap();
  await expect(h.sheet(page)).toContainText('Neuer Tag');
};
/** Closes the open sheet by a tap beside it. */
const closeSheet = async page => {
  await page.locator('.sheet-ov.on').tap({ position: { x: 20, y: 20 } });
  await expect(h.sheet(page)).toHaveCount(0);
};

test.describe('A new day needs a name', () => {
  test('Hinzufügen waits for a name', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await expect(nameField(page)).toHaveValue('');
    await expect(action(page, 'Hinzufügen')).toBeDisabled();
    // a day that does not exist yet cannot be deleted
    await expect(action(page, 'Tag löschen')).toBeHidden();
  });

  test('Spaces are no name', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await nameField(page).fill('   ');
    await expect(action(page, 'Hinzufügen')).toBeDisabled();
  });

  test('New day is added at the end', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await nameField(page).fill('D');
    await action(page, 'Hinzufügen').tap();
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C', 'D']);
    await expect(h.dayCard(page, 'D')).toContainText('Noch keine Übungen');
    await expect(h.segment(page, 'D')).toHaveAttribute('aria-current', 'true');
    await expect(h.message(page)).toContainText('Tag hinzugefügt');
  });
});

test.describe('A day is renamed in its sheet', () => {
  test('Speichern renames the day', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await expect(nameField(page)).toHaveValue('B');
    await nameField(page).fill('B2');
    await action(page, 'Speichern').tap();
    expect(await h.dayNames(page)).toEqual(['A', 'B2', 'C']);
  });

  test('Empty name cannot be saved', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await nameField(page).fill('');
    await expect(action(page, 'Speichern')).toBeDisabled();
    await closeSheet(page);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
  });
});

test.describe('A day is deleted from its sheet', () => {
  const askToDeleteB = async page => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await action(page, 'Tag löschen').tap();
    await expect(h.question(page)).toContainText('Tag löschen?');
  };

  test('Day header offers no delete', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    for (const day of ['A', 'B', 'C']) {
      await h.openDay(page, day);
      await expect(pencil(page, day)).toBeVisible();
      await expect(header(page, day).locator('.arrow svg')).toHaveCount(0);
      // the pencil is the only control of the header
      await expect(header(page, day).locator('button, [role="button"]')).toHaveCount(1);
      await expect(header(page, day)).not.toContainText(/löschen|✕|×/i);
    }
  });

  test('Tag löschen asks first', async ({ page }) => {
    await askToDeleteB(page);
    await expect(h.question(page)).toContainText('„B" und alle zugehörigen Übungen werden entfernt.');
    await expect(h.question(page).locator('button')).toHaveText(['Abbrechen', 'Löschen']);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Löschen removes the day', async ({ page }) => {
    await askToDeleteB(page);
    await h.question(page).getByText('Löschen', { exact: true }).tap();
    await expect(h.question(page)).toHaveCount(0);
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.dayNames(page)).toEqual(['A', 'C']);
  });

  test('Abbrechen keeps the day', async ({ page }) => {
    await askToDeleteB(page);
    await h.question(page).getByText('Abbrechen', { exact: true }).tap();
    await expect(h.question(page)).toHaveCount(0);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
  });
});

test.describe('The day of a paused training cannot be edited or deleted', () => {
  test('Day of the paused training has no pencil', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await expect(pencil(page, 'B')).toHaveCount(0);
    await expect(header(page, 'B')).toContainText('Im laufenden Training, danach wieder bearbeitbar');
    await h.openDay(page, 'A');
    await expect(pencil(page, 'A')).toBeVisible();
    await h.openDay(page, 'C');
    await expect(pencil(page, 'C')).toBeVisible();
  });

  test('Pencil returns after the training', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await h.openTab(page, 'screen-plan');
    await h.openDay(page, 'B');
    await expect(pencil(page, 'B')).toBeVisible();
  });
});

test.describe('A day name is unique within its plan', () => {
  const line = page => h.nameTakenLine(page);

  test('Taken name cannot be added', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await nameField(page).fill('B');
    await expect(action(page, 'Hinzufügen')).toBeDisabled();
    await expect(line(page)).toBeVisible();
    expect(await h.nameTakenLineIsBelowField(page)).toBe(true);
  });

  test('Line disappears when the name is free', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await nameField(page).fill('B');
    await expect(line(page)).toBeVisible();
    await nameField(page).fill('B2');
    await expect(line(page)).toBeHidden();
    await expect(action(page, 'Hinzufügen')).toBeEnabled();
  });

  test('Empty name shows no line', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await openNewDay(page);
    await expect(nameField(page)).toHaveValue('');
    await expect(line(page)).toBeHidden();
  });

  test('Upper and lower case make no new name', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['Beine', 'Push', 'Pull'] }));
    await openNewDay(page);
    await nameField(page).fill('beine');
    await expect(action(page, 'Hinzufügen')).toBeDisabled();
    await expect(line(page)).toBeVisible();
    expect(await h.nameTakenLineIsBelowField(page)).toBe(true);
  });

  test('Spaces around a name do not count', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['Beine', 'Push', 'Pull'] }));
    await openNewDay(page);
    await nameField(page).fill('Beine ');
    await expect(action(page, 'Hinzufügen')).toBeDisabled();
  });

  test('Taken name cannot be saved', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await nameField(page).fill('C');
    await expect(action(page, 'Speichern')).toBeDisabled();
    await expect(line(page)).toBeVisible();
    expect(await h.nameTakenLineIsBelowField(page)).toBe(true);
    await closeSheet(page);
    expect(await h.dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('A day is not in the way of its own name', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'B');
    await expect(nameField(page)).toHaveValue('B');
    await expect(action(page, 'Speichern')).toBeEnabled();
    await expect(line(page)).toBeHidden();
  });

  test('A day can change the case of its own name', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['beine', 'Push', 'Pull'] }));
    await h.editDay(page, 'beine');
    await nameField(page).fill('Beine');
    await action(page, 'Speichern').tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.dayNames(page)).toEqual(['Beine', 'Push', 'Pull']);
  });

  test('Same name in another plan is allowed', async ({ page }) => {
    // The active plan has A and C, another plan has the day B.
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'C'], otherPlans: [{ id: 'p2', name: 'Anderer Plan', days: ['B'] }] }));
    await openNewDay(page);
    await nameField(page).fill('B');
    await expect(action(page, 'Hinzufügen')).toBeEnabled();
    await expect(line(page)).toBeHidden();
  });

  test('Days saved before this change keep their names', async ({ page }) => {
    // Data as the app could store it before the rule: two days of one plan share a name.
    await h.openPlanWith(page, h.makeDb({ days: ['B', { name: 'B', id: 'B-second' }, 'C'] }));
    expect(await h.dayNames(page)).toEqual(['B', 'B', 'C']);
    // Nothing is renamed in the stored data either.
    await page.reload();
    await h.openTab(page, 'screen-plan');
    expect(await h.dayNames(page)).toEqual(['B', 'B', 'C']);
  });
});
