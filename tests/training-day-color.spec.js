// @ts-check
const { test, expect } = require('@playwright/test');
const { makeDb, openTab, openPlanWith, dayNames, dayCard, colourOf, moveDay } = require('./helpers');

// Colours are named by their place in the pool, 1 to 7, as in the spec.

async function addDay(page, name) {
  await page.locator('#plan-add-day').tap();
  await page.locator('#day-name-input').fill(name);
  await page.locator('#day-modal-save-btn').tap();
  await expect(dayCard(page, name)).toHaveCount(1);
}

async function deleteDay(page, name) {
  await dayCard(page, name).locator('.plan-day-btn.danger').tap();
  await page.locator('#confirm-ok-btn').tap();
  await expect(dayCard(page, name)).toHaveCount(0);
}

const sevenDays = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

test.describe('A training day keeps its colour', () => {
  test('Colour stays with the day when it moves', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    expect([await colourOf(page, 'A'), await colourOf(page, 'B'), await colourOf(page, 'C')]).toEqual([1, 2, 3]);
    await moveDay(page, 'C', 'above', 'A');
    expect(await dayNames(page)).toEqual(['C', 'A', 'B']);
    expect([await colourOf(page, 'A'), await colourOf(page, 'B'), await colourOf(page, 'C')]).toEqual([1, 2, 3]);
  });

  test('Colour survives a reload', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await moveDay(page, 'C', 'above', 'A');
    await page.reload();
    await openTab(page, 'screen-plan');
    expect(await dayNames(page)).toEqual(['C', 'A', 'B']);
    expect(await colourOf(page, 'C')).toBe(3);
  });

  test('Colour stays when another day is deleted', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await deleteDay(page, 'A');
    expect([await colourOf(page, 'B'), await colourOf(page, 'C')]).toEqual([2, 3]);
  });
});

test.describe('A new day gets a free colour', () => {
  test('New day gets a colour no other day uses', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await addDay(page, 'D');
    const d = await colourOf(page, 'D');
    expect(d).toBeGreaterThanOrEqual(1);
    expect(d).toBeLessThanOrEqual(7);
    expect([1, 2, 3]).not.toContain(d);
  });

  test('Colour of a deleted day is free again', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: sevenDays }));
    expect(await colourOf(page, 'B')).toBe(2);
    await deleteDay(page, 'B');
    await addDay(page, 'H');
    expect(await colourOf(page, 'H')).toBe(2);
  });

  test('Colours are counted per plan', async ({ page }) => {
    // The active plan is empty, another plan uses all 7 colours.
    await openPlanWith(page, makeDb({ days: [], otherPlans: [{ id: 'p2', name: 'Voll', days: sevenDays }] }));
    await addDay(page, 'C');
    const c = await colourOf(page, 'C');
    expect(c).toBeGreaterThanOrEqual(1);
    expect(c).toBeLessThanOrEqual(7);
  });
});

test.describe('A copied plan keeps the day colours', () => {
  test('Copy keeps the colours of its source', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: [{ name: 'A', color: 0 }, { name: 'C', color: 2 }] }));
    await page.locator('.plan-sw').tap();
    await page.locator('[onclick="openPlanNew()"]').tap();
    await page.locator('#pl-name').fill('Zweiter Plan');
    await page.locator('.ss-chip', { hasText: 'Kopie' }).tap();
    await page.locator('#pl-ok').tap();
    await page.locator('#plans-body .btn-primary', { hasText: 'Aktivieren' }).tap();
    await expect(page.locator('#plan-name')).toHaveText('Zweiter Plan');
    expect(await dayNames(page)).toEqual(['A', 'C']);
    expect([await colourOf(page, 'A'), await colourOf(page, 'C')]).toEqual([1, 3]);
  });
});

test.describe('Existing data keeps the colours it shows today', () => {
  test('Days saved before this change keep their colours', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], version: 3 }));
    expect([await colourOf(page, 'A'), await colourOf(page, 'B'), await colourOf(page, 'C')]).toEqual([1, 2, 3]);
  });

  test('Migrated colours stay with the day', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], version: 3 }));
    await moveDay(page, 'C', 'above', 'A');
    expect(await dayNames(page)).toEqual(['C', 'A', 'B']);
    expect(await colourOf(page, 'C')).toBe(3);
  });

  test('Days of an inactive plan keep their colours', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], version: 3, otherPlans: [{ id: 'p2', name: 'R', days: ['X', 'Y'] }] }));
    await page.locator('.plan-sw').tap();
    // by id: the name "R" also matches the word "Trainingstage" in every row
    await page.locator(`#plans-body .pl-row[onclick="switchPlan('p2')"]`).tap();
    await expect(page.locator('#plan-name')).toHaveText('R');
    // Reorder first: a colour that only followed the position would change now.
    await moveDay(page, 'Y', 'above', 'X');
    expect([await colourOf(page, 'X'), await colourOf(page, 'Y')]).toEqual([1, 2]);
  });
});
