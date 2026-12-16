// @ts-check
const { test, expect } = require('@playwright/test');
const { makeDb, openPlanWith, dayNames, dayCard, addDay, deleteDay, editDay, offered, offeredActions, duplicateDay } = require('./helpers');

const addButton = page => page.locator('#plan-add-day');

test.describe('A plan has at most 7 training days', () => {
  test('Seventh day can be added', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F'] }));
    await addDay(page, 'G');
    expect(await dayNames(page)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  });

  test('Plan with 7 days accepts no eighth day', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }));
    expect(await dayNames(page)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    await expect(addButton(page)).toBeHidden();
    // No other control in the Plan tab adds a day either.
    await expect(page.locator('#screen-plan [onclick*="showAddDayModal"]:visible')).toHaveCount(0);
  });

  test('Deleting a day makes room again', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }));
    await deleteDay(page, 'B');
    await expect(addButton(page)).toBeVisible();
    await addDay(page, 'H');
    expect(await dayNames(page)).toEqual(['A', 'C', 'D', 'E', 'F', 'G', 'H']);
  });
});

test.describe('A full plan offers no Duplizieren', () => {
  test('Plan with 7 days offers no Duplizieren', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }));
    await editDay(page, 'B');
    expect(await offeredActions(page)).toEqual(['Tag löschen', 'Speichern']);
    await expect(offered(page, 'Duplizieren')).toHaveCount(0);
  });

  test('Seventh day can be a copy', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F'] }));
    await duplicateDay(page, 'A', 'A 2');
    expect(await dayNames(page)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'A 2']);
    await expect(addButton(page)).toBeHidden();
    await expect(page.locator('#screen-plan [onclick*="showAddDayModal"]:visible')).toHaveCount(0);
  });
});
