// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const home = page => page.locator('#screen-home');
const rows = page => home(page).locator('.card .r');
/** Name and target of every listed exercise, e.g. "X 3×8-10". */
const listed = async page => (await rows(page).allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());

const abc = {
  days: ['A', { name: 'B', exercises: ['X', 'Y'] }, 'C'],
  exercises: { X: { sets: 3, reps: '8-10' }, Y: { sets: 3, reps: '12-15' } },
};

test.describe('Start shows one training day and one action', () => {
  test('Ready state shows the next day with its exercises', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...abc, history: [{ day: 'B', daysAgo: 6 }, { day: 'A', daysAgo: 3 }] }));
    await expect(home(page).locator('.h-name')).toHaveText('B');
    await expect(home(page)).toContainText('Zuletzt vor 6 Tagen');
    expect(await listed(page)).toEqual(['X 3×8-10', 'Y 3×12-15']);
    const start = home(page).getByText('Training starten', { exact: true });
    const rest = home(page).getByText('Aktive Erholung', { exact: true });
    await expect(start).toBeVisible();
    await expect(rest).toBeVisible();
    const a = await start.boundingBox(), b = await rest.boundingBox();
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
  });

  test('Suggested day starts with one tap', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...abc, history: [{ day: 'A', daysAgo: 3 }] }));
    await home(page).getByText('Training starten', { exact: true }).tap();
    await expect(h.training(page).locator('#workout-title')).toHaveText('B');
  });

  test('Ready state shows no volume and no trend', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      ...abc,
      history: [
        { day: 'B', daysAgo: 13, sets: { X: [[40, 10], [40, 10]] } },
        { day: 'B', daysAgo: 6, sets: { X: [[50, 10], [50, 10]] } },
        { day: 'A', daysAgo: 3 },
      ],
    }));
    await expect(home(page).locator('.h-name')).toHaveText('B');
    const text = await home(page).innerText();
    expect(text).not.toMatch(/\bkg\b/);
    expect(text).not.toContain('1.000');
    expect(text).not.toMatch(/[↑↓%]/);
  });
});

test.describe('Start shows a paused training', () => {
  test('Paused training is shown with the way back', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...abc, pausedDay: 'B', pausedAtSeconds: 24 * 60 + 10 }));
    await expect(home(page)).toContainText('Training pausiert');
    await expect(home(page).locator('.h-name')).toHaveText('B');
    expect(await listed(page)).toEqual(['X 3×8-10', 'Y 3×12-15']);
    await expect(home(page).getByText('Training starten')).toHaveCount(0);
    await expect(home(page).getByText('Aktive Erholung')).toHaveCount(0);
    const bar = h.pausedBar(page);
    await expect(bar).toBeVisible();
    await expect(bar).toContainText('B');
    await expect(bar).toContainText('Pausiert bei 24:10 min');
    await expect(bar).toContainText('Fortsetzen');
    // the bar stands above the tabs
    const b = await bar.boundingBox(), t = await page.locator('#tabbar').boundingBox();
    expect(b.y + b.height).toBeLessThanOrEqual(t.y);
  });

  test('Fortsetzen opens the paused training', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...abc, pausedDay: 'B' }));
    await h.pausedBar(page).getByText('Fortsetzen').tap();
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page)).toContainText('B');
    await expect(h.loggedSets(page)).toHaveCount(2);
  });

  test('Paused training offers no choice of another day', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...abc, pausedDay: 'B' }));
    await expect(h.homeName(page)).toHaveText('B');
    await expect(h.homeName(page).locator('svg')).toHaveCount(0);
    await h.homeName(page).tap();
    await page.waitForTimeout(400);
    await expect(h.sheet(page)).toHaveCount(0);
    // the same name does offer it once no training is paused any more
    await h.resumeTraining(page);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await h.question(page).getByText('Verwerfen', { exact: true }).tap();
    await h.openDays(page);
  });
});

test.describe('Start after a training today', () => {
  test('Trained today shows the next day and what was trained', async ({ page }) => {
    // Q stands first, so the colour of A is not the one of the old accent token.
    await h.openWith(page, h.makeDb({ ...abc, days: ['Q', ...abc.days], history: [{ day: 'B', daysAgo: 5 }, { day: 'A', daysAgo: 0 }] }));
    await expect(home(page).locator('.h-name')).toHaveText('B');
    expect(await listed(page)).toEqual(['X 3×8-10', 'Y 3×12-15']);
    const start = home(page).getByText('Training starten', { exact: true });
    await expect(start).toBeVisible();
    const line = home(page).locator('.hfoot .sub');
    await expect(line).toHaveText('Heute trainiert: A');
    expect(await h.cellColour(line.locator('.cell'))).toBe(await h.dayColour(page, 'A'));
    const a = await start.boundingBox(), b = await line.boundingBox();
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
    await expect(home(page).getByText('Aktive Erholung')).toHaveCount(0);
  });
});

test.describe('Start without a plan', () => {
  test('No plan leads to the Plan tab', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: [] }));
    await expect(home(page).locator('.h-name')).toHaveText('Noch kein Plan');
    await expect(home(page)).toContainText('Leg deine Trainingstage an, dann steht hier dein nächstes Training.');
    await expect(home(page).locator('.strip')).toHaveCount(0);
    await expect(rows(page)).toHaveCount(0);
    await home(page).getByText('Plan anlegen', { exact: true }).tap();
    await expect(page.locator('#screen-plan')).toHaveClass(/active/);
  });
});

const restAction = page => home(page).getByText('Aktive Erholung', { exact: true });
const bNext = { days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 2 }, { day: 'C', daysAgo: 9 }] };

test.describe('Aktive Erholung is logged at once and can be taken back', () => {
  test('Aktive Erholung is logged without a question', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await expect(home(page).locator('.h-name')).toHaveText('B');
    expect(await h.stripCellEmpty(page, 0)).toBe(true);
    await restAction(page).tap();
    await expect(h.question(page)).toHaveCount(0);
    await expect(h.message(page)).toContainText('Aktive Erholung geloggt');
    await expect(h.message(page).getByText('Rückgängig', { exact: true })).toBeVisible();
    expect(await h.stripCellEmpty(page, 0)).toBe(false);
    expect(await h.cellColour(h.stripCell(page, 0))).toBe(await h.restColour(page));
  });

  test('Start says that today is a rest day', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...bNext, history: [...bNext.history, { rest: true, daysAgo: 0 }] }));
    await expect(home(page).getByText('Aktive Erholung heute geloggt', { exact: true })).toBeVisible();
    await expect(restAction(page)).toHaveCount(0);
    await expect(home(page).locator('button', { hasText: 'Aktive Erholung' })).toHaveCount(0);
    await expect(home(page).locator('.h-name')).toHaveText('B');
    await expect(home(page).getByText('Training starten', { exact: true })).toBeVisible();
  });

  test('Rückgängig removes the rest day', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await restAction(page).tap();
    await expect(home(page).getByText('Aktive Erholung heute geloggt', { exact: true })).toBeVisible();
    await h.message(page).getByText('Rückgängig', { exact: true }).tap();
    await expect(restAction(page)).toBeVisible();
    await expect(home(page)).not.toContainText('heute geloggt');
    expect(await h.stripCellEmpty(page, 0)).toBe(true);
    await h.openKonsistenz(page);
    // no entry: today looks like yesterday, which is empty as well
    expect(await h.cellColour(h.konsCell(page, 0))).toBe(await h.cellColour(h.konsCell(page, 1)));
    expect(await h.konsRestColour(page)).toBeNull();
  });

  test('Rest day stays after the message is gone', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await restAction(page).tap();
    await expect(h.message(page)).toContainText('Aktive Erholung geloggt');
    await expect(h.message(page)).toHaveCount(0, { timeout: 8000 });
    await h.openKonsistenz(page);
    const colour = await h.konsRestColour(page);
    expect(colour).not.toBeNull();
    expect(await h.cellColour(h.konsCell(page, 0))).toBe(colour);
    expect(await h.cellColour(h.konsCell(page, 1))).not.toBe(colour);
  });
});
