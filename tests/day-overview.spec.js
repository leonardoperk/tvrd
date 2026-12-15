// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

/** The row of a day in the Tage tab. */
const row = (page, name) => page.locator('#screen-overview .day').filter({
  has: page.locator('.day-n', { hasText: new RegExp(`^${name}$`) }),
});

async function openTage(page, db) {
  await h.openWith(page, db);
  await h.openTab(page, 'screen-overview');
}

test.describe('A day row shows the name and when the day was last trained', () => {
  test('Day rows say when the day was last trained', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 6 }, { day: 'C', daysAgo: 2 }, { day: 'B', daysAgo: 1 }],
    }));
    await expect(row(page, 'A')).toContainText('vor 6 Tagen');
    await expect(row(page, 'B')).toContainText(/(?<!vor)gestern/);
    await expect(row(page, 'C')).toContainText('vorgestern');
  });

  test('Day trained today says heute', async ({ page }) => {
    await openTage(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 0 }] }));
    await expect(row(page, 'A')).toContainText('heute');
  });

  test('Day without a training says so', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 1 }],
    }));
    await expect(row(page, 'C')).toContainText('Noch kein Training');
  });

  test('Day row shows no volume, no trend and no duration', async ({ page }) => {
    // 3 sets of 14 with 69 kg are 2.898 kg
    await openTage(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }],
      history: [
        { day: 'A', daysAgo: 8, sets: { X: [[60, 14], [60, 14], [60, 14]] }, minutes: 70 },
        { day: 'A', daysAgo: 1, sets: { X: [[69, 14], [69, 14], [69, 14]] }, minutes: 77 },
      ],
    }));
    await expect(row(page, 'A')).toContainText('gestern');
    const text = await row(page, 'A').innerText();
    expect(text).not.toContain('2.898');
    expect(text).not.toMatch(/\bkg\b/);
    expect(text).not.toMatch(/[↑↓%]/);
    expect(text).not.toMatch(/\bmin\b/);
    expect(text).not.toContain('77');
  });
});

test.describe('The day to train next is marked', () => {
  test('The day Start shows is marked Empfohlen', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 2 }] }));
    await expect(page.locator('#screen-home .h-name')).toHaveText('B');
    await h.openTab(page, 'screen-overview');
    await expect(row(page, 'B')).toContainText('Empfohlen');
    await expect(row(page, 'A')).not.toContainText('Empfohlen');
    await expect(row(page, 'C')).not.toContainText('Empfohlen');
  });
});
