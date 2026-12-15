// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

// Colour is checked as the user sees it: the tests read what the browser
// paints, not class names.

/**
 * The tone an element is marked with (its background), and whether that is
 * the neutral light tone: a veil of white, in no day colour.
 * @param {import('@playwright/test').Page} page @param {import('@playwright/test').Locator} el
 */
async function expectNeutralMark(page, el) {
  // poll: the mark fades in
  await expect.poll(async () => (await h.paint(el))[0]).toMatch(/^rgba\(255, 255, 255, 0\.1[0-9]*\)$/);
  const [tone] = await h.paint(el);
  expect(h.isNeutral(tone)).toBe(true);
  expect(await h.dayColours(page)).not.toContain(await h.fillColour(el));
  expect(await h.isFilled(el)).toBe(false);
}

test.describe('A rail marks what belongs to a training day', () => {
  test('Day rows carry their rail', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openTab(page, 'screen-overview');
    const rows = page.locator('#screen-overview .day');
    await expect(rows).toHaveCount(3);
    for (const [i, name] of ['A', 'B', 'C'].entries()) {
      await expect(rows.nth(i)).toContainText(name);
      expect(await h.railColour(rows.nth(i))).toBe(await h.poolColour(page, i + 1));
    }
  });
});

test.describe('One filled main action per screen', () => {
  test('Start fills its main action with the colour of the next day', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 2 }] }));
    await expect(page.locator('#screen-home .h-name')).toHaveText('B');
    const start = page.locator('#screen-home').getByText('Training starten', { exact: true });
    expect(await h.fillColour(start)).toBe(await h.poolColour(page, 2));
    // nothing else on Start is filled, the tab bar included
    const filled = [...await h.filledActions(page.locator('#screen-home')), ...await h.filledActions(page.locator('#tabbar'))];
    expect(await Promise.all(filled.map(el => el.innerText()))).toEqual(['Training starten']);
  });

  test('Main action without a day is neutral', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: [] }));
    const action = page.locator('#screen-home').getByText('Plan anlegen', { exact: true });
    const colour = await h.fillColour(action);
    expect(colour).not.toBeNull();
    expect(h.isNeutral(colour)).toBe(true);
    expect(await h.dayColours(page)).not.toContain(colour);
  });
});

test.describe('A superset is a bracket', () => {
  test('Superset is bracketed on Start', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', { ss: ['Y', 'Z'] }] }] }));
    await expect(page.locator('#screen-home .h-name')).toHaveText('A');
    const row = name => page.locator('#screen-home .card .r').filter({ hasText: name });
    expect(await h.hasBracket(row('Y'))).toBe(true);
    expect(await h.hasBracket(row('Z'))).toBe(true);
    expect(await h.hasBracket(row('X'))).toBe(false);
    // joined: the bracket of Y reaches the one of Z
    const y = await row('Y').boundingBox(), z = await row('Z').boundingBox();
    expect(Math.abs(y.y + y.height - z.y)).toBeLessThanOrEqual(1);
  });
});

// A training of A with a first exercise X: two logged sets, one that is not.
const trainingOfA = { days: [{ name: 'A', exercises: ['X', 'Y'] }, 'B'], history: [{ day: 'B', daysAgo: 2 }], pausedDay: 'A' };
/** The pause control of an exercise of the open training, by position. */
const pauseControl = (page, n) => h.training(page).locator('.ex').nth(n).locator('.rail');
/** The area of the pause control the user sees. */
const pauseArea = (page, n) => pauseControl(page, n).locator('.rail-v');

test.describe('The running pause is the coloured area of a training', () => {
  test('Running pause carries the day colour', async ({ page }) => {
    await h.openWith(page, h.makeDb(trainingOfA));
    await h.resumeTraining(page);
    expect(await h.isFilled(pauseArea(page, 0))).toBe(false);
    await pauseControl(page, 0).tap();
    await expect.poll(() => h.fillColour(pauseArea(page, 0))).toBe(await h.dayColour(page, 'A'));
    expect(await h.isFilled(h.training(page).getByText('Training beenden', { exact: true }))).toBe(false);
  });

  test('Training without a running pause has no filled area', async ({ page }) => {
    await h.openWith(page, h.makeDb(trainingOfA));
    await h.resumeTraining(page);
    for (const el of await h.training(page).locator('button, .rail-v, .rest-chip').all()) {
      if (await el.isVisible()) expect(await h.isFilled(el)).toBe(false);
    }
  });
});

test.describe('Red means attention', () => {
  test('Pause that is over turns red', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...trainingOfA, exercises: { X: { rest: 1 } } }));
    await h.resumeTraining(page);
    await pauseControl(page, 0).tap();
    await expect.poll(() => h.fillColour(pauseArea(page, 0))).toBe(await h.dayColour(page, 'A'));
    // the pause time of 1 second is over
    await expect.poll(async () => h.isRed((await h.paint(pauseArea(page, 0)))[0]), { intervals: [100] }).toBe(true);
    expect(await h.dayColours(page)).not.toContain(await h.fillColour(pauseArea(page, 0)));
    const display = h.training(page).locator('.hdr .rest-chip');
    await expect(display).toBeVisible();
    expect(h.isRed((await h.paint(display))[0])).toBe(true);
  });
});

test.describe('Dashed means not logged', () => {
  test('Only sets that are not logged are dashed', async ({ page }) => {
    await h.openWith(page, h.makeDb(trainingOfA));
    await h.resumeTraining(page);
    const sets = h.training(page).locator('.ex').first().locator('.set');
    await expect(sets).toHaveCount(3);
    for (const [i, dashed] of [false, false, true].entries()) {
      for (const field of await sets.nth(i).locator('.step').all()) expect(await h.isDashed(field)).toBe(dashed);
    }
  });
});

test.describe('Texts carry no emojis and no decoration', () => {
  test('Finish screen shows no emoji', async ({ page }) => {
    await h.openWith(page, h.makeDb(trainingOfA));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    const text = await page.locator('#screen-finish').innerText();
    expect(text.toLowerCase()).toContain('training beendet');   // set in capitals
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

test.describe('Active states are neutral', () => {
  test('Selected tab is neutral', async ({ page }) => {
    await h.seed(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await page.goto('/');
    await h.openTab(page, 'screen-analytics');
    const tab = page.locator('#tabbar .tab', { hasText: 'Statistik' });
    await expectNeutralMark(page, tab);
    // the other tabs carry no mark
    for (const name of ['Start', 'Tage', 'Plan']) {
      // poll: the tab that was selected before fades out for a moment
      const other = page.locator('#tabbar .tab', { hasText: name });
      await expect.poll(async () => (await h.paint(other))[0]).toBe('rgba(0, 0, 0, 0)');
    }
  });
});
