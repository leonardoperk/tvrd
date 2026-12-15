// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const nameField = page => h.sheet(page).getByLabel('Name des Tages');
const action = (page, word) => h.sheet(page).getByText(word, { exact: true });
const header = (page, day) => h.dayCard(page, day).locator('.pday-h');
const pencil = (page, day) => header(page, day).getByLabel('Tag bearbeiten');
const openNewDay = async page => {
  await page.locator('#screen-plan .addrow', { hasText: /^Tag$/ }).tap();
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
      await expect(pencil(page, day)).toBeVisible();
      await expect(header(page, day).locator('.arrow svg')).toBeVisible();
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
    await expect(pencil(page, 'A')).toBeVisible();
    await expect(pencil(page, 'C')).toBeVisible();
  });

  test('Pencil returns after the training', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await h.openTab(page, 'screen-plan');
    await expect(pencil(page, 'B')).toBeVisible();
  });
});
