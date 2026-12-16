// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

// Tests for bugs whose fix changes no scenario. The spec files hold one test
// per scenario and nothing else, so these live here, grouped by ticket.

// Twelve exercises: clearly more than Start shows at once at 375 x 812, so the
// first rows are out of sight when the last one is reached.
const LONG_DAY = ['Kniebeuge', 'Beinpresse', 'Beinstrecker', 'Beinbeuger', 'Wadenheben',
  'Ausfallschritte', 'Hip Thrust', 'Hackenschmidt', 'Rumänisches Kreuzheben', 'Wadenheben sitzend',
  'Abduktoren Maschine', 'Adduktoren Maschine'];

/**
 * Walks the list of a card from the first exercise to the last, the way the
 * user scrolls it, and checks at every row that the rail stands beside it.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} card @param {string} day
 */
async function expectRailBesideEveryExercise(page, card, day) {
  const rail = card.locator(':scope > .dr');
  const rows = card.locator('.r');
  await expect(rows).toHaveCount(LONG_DAY.length);
  expect(await h.railColour(card)).toBe(await h.dayColour(page, day));

  for (let i = 0; i < LONG_DAY.length; i++) {
    const row = rows.nth(i);
    await row.scrollIntoViewIfNeeded();
    await expect(row).toContainText(LONG_DAY[i]);
    await expect(row).toBeInViewport({ ratio: 0.9 });
    const [c, r, x] = await Promise.all([card.boundingBox(), rail.boundingBox(), row.boundingBox()]);
    if (!c || !r || !x) throw new Error('card, rail or row is not on the page');
    const middle = x.y + x.height / 2;
    // the rail has not left the card ...
    expect(r.y).toBeGreaterThanOrEqual(c.y);
    expect(r.y + r.height).toBeLessThanOrEqual(c.y + c.height);
    // ... and reaches this row
    expect(r.y).toBeLessThanOrEqual(middle);
    expect(r.y + r.height).toBeGreaterThanOrEqual(middle);
  }
  // The list really is longer than its card: at the end the start is out of sight.
  await expect(rows.first()).not.toBeInViewport();
}

test.describe('LL-98: on Start the rail stands beside every exercise of a long day', () => {
  test('Next day with more exercises than fit on the screen', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: ['Push', { name: 'Beine', exercises: LONG_DAY }],
      history: [{ day: 'Push', daysAgo: 1 }],
    }));
    await expect(h.screen(page)).toContainText('Beine');
    await expectRailBesideEveryExercise(page, h.screen(page).locator('.card.list'), 'Beine');
  });

  test('Paused training with more exercises than fit on the screen', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: ['Push', { name: 'Beine', exercises: LONG_DAY }],
      pausedDay: 'Beine',
    }));
    await expect(h.screen(page)).toContainText('Training pausiert');
    await expectRailBesideEveryExercise(page, h.screen(page).locator('.card.list'), 'Beine');
  });
});

test.describe('LL-98: on the finish screen the rail stands beside every new maximum weight of a long day', () => {
  test('Training with more new maximum weights than fit on the screen', async ({ page }) => {
    // Every exercise was trained before with 20 kg and now with 22,5 kg.
    const sets = kg => Object.fromEntries(LONG_DAY.map(name => [name, [[kg, 10]]]));
    await h.openWith(page, h.makeDb({
      days: [{ name: 'Beine', exercises: LONG_DAY }],
      history: [{ day: 'Beine', daysAgo: 7, sets: sets(20) }],
      pausedDay: 'Beine', pausedSets: sets(22.5),
    }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    const card = h.screen(page).locator('.home > .card');
    await expect(card).toContainText('Neues Max. Gewicht');
    await expectRailBesideEveryExercise(page, card, 'Beine');
  });
});
