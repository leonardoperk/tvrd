// @ts-check
const { test, expect } = require('@playwright/test');
const { makeDb, openPlanWith, dayNames, dayCard } = require('./helpers');

const addButton = page => page.locator('#plan-add-day');

async function addDay(page, name) {
  await addButton(page).tap();
  await page.locator('#day-name-input').fill(name);
  await page.locator('#day-modal-save-btn').tap();
  await expect(dayCard(page, name)).toHaveCount(1);
}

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
    await dayCard(page, 'B').locator('.plan-day-btn.danger').tap();
    await page.locator('#confirm-ok-btn').tap();
    await expect(dayCard(page, 'B')).toHaveCount(0);
    await expect(addButton(page)).toBeVisible();
    await addDay(page, 'H');
    expect(await dayNames(page)).toEqual(['A', 'C', 'D', 'E', 'F', 'G', 'H']);
  });
});
