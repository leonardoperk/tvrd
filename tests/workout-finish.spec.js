// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const home = page => page.locator('#screen-home');

/** Finishes the open training and checks that nothing comes between it and Start. */
async function finishToStart(page) {
  const seen = await h.watchScreens(page);
  await h.finishTraining(page);
  // a message fades in, so give one the time to show
  await page.waitForTimeout(500);
  const { screens, messages } = await seen();
  expect(screens.filter(id => id !== 'screen-home')).toEqual([]);
  expect(messages).toEqual([]);
  await h.expectNoMessage(page);
  await expect(page.locator('#tabbar')).toBeVisible();
  await expect(home(page)).toBeVisible();
}

async function openPRs(page) {
  await h.openTab(page, 'screen-analytics');
  await page.locator('#analytics-body').getByText('PRs', { exact: false }).first().tap();
  await expect(page.locator('#screen-prs')).toHaveClass(/active/);
}

// A training of A with 2 logged sets, B was trained last, so A is next.
const openTrainingOfA = async page => {
  await h.openWith(page, h.makeDb({ days: ['A', 'B'], history: [{ day: 'B', daysAgo: 3 }], pausedDay: 'A' }));
  await h.resumeTraining(page);
  await expect(h.loggedSets(page)).toHaveCount(2);
};

test.describe('Discarding a training asks first', () => {
  test('Verwerfen asks when sets are logged', async ({ page }) => {
    await openTrainingOfA(page);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    const q = h.question(page);
    await expect(q).toBeVisible();
    await expect(q).toContainText('Training verwerfen?');
    await expect(q).toContainText('Alle Einträge dieses Trainings gehen verloren.');
    await expect(q.locator('button')).toHaveText(['Weitermachen', 'Verwerfen']);
  });

  test('Weitermachen keeps the training', async ({ page }) => {
    await openTrainingOfA(page);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await h.question(page).getByText('Weitermachen', { exact: true }).tap();
    await expect(h.question(page)).toHaveCount(0);
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page)).toContainText('A');
    await expect(h.loggedSets(page)).toHaveCount(2);
  });

  test('Verwerfen in the question saves nothing', async ({ page }) => {
    await openTrainingOfA(page);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await h.question(page).getByText('Verwerfen', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await expect(home(page).locator('.h-name')).toHaveText('A');
    await expect(home(page).getByText('Training starten', { exact: true })).toBeVisible();
    await expect(h.pausedBar(page)).toBeHidden();
    await h.openKonsistenz(page);
    const today = await h.cellColour(h.konsToday(page));
    expect(await h.dayColours(page)).not.toContain(today);
    expect(today).not.toBe(h.OTHER_PLAN);
  });

  test('Training without logged sets closes without a question', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B'], history: [{ day: 'B', daysAgo: 3 }] }));
    await home(page).getByText('Training starten', { exact: true }).tap();
    await expect(h.training(page)).toBeVisible();
    await expect(h.loggedSets(page)).toHaveCount(0);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await expect(h.question(page)).toHaveCount(0);
    await expect(page.locator('#screen-workout.open')).toHaveCount(0);
    await expect(home(page).locator('.h-name')).toHaveText('A');
    await expect(home(page).getByText('Training starten', { exact: true })).toBeVisible();
  });
});

test.describe('Finishing a training requires confirmation', () => {
  test('Continue after tapping finish by accident', async ({ page }) => {
    await openTrainingOfA(page);
    const before = await h.savedHistory(page);
    await h.training(page).getByText('Training beenden', { exact: true }).tap();
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Training beenden?');
    await expect(h.sheet(page).locator('.sheet-s')).toHaveText('2 Sets werden gespeichert.');
    await expect(h.sheet(page).locator('button')).toHaveText(['Beenden', 'Weiter trainieren']);
    await h.sheet(page).getByText('Weiter trainieren', { exact: true }).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page).locator('#workout-title')).toHaveText('A');
    await expect(h.loggedSets(page)).toHaveCount(2);
    expect(await h.savedHistory(page)).toEqual(before);
  });
});

test.describe('Saving returns directly to Start', () => {
  // Wednesday. Monday of the same week is two days before.
  const WEDNESDAY = '2027-01-06 18:00';
  const MONDAY = 2;
  const openOnWednesday = async (page, history) => {
    await h.setDate(page, WEDNESDAY);
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], now: h.vienna(WEDNESDAY), history }));
    await h.openBacklog(page, MONDAY);
    await h.sheet(page).locator('.rows .r').filter({ hasText: 'A' }).tap();
    await expect(h.loggedSets(page)).toHaveCount(3);
  };

  test('Save today\'s training and see the next day', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'A' }));
    await h.resumeTraining(page);
    await expect(h.loggedSets(page)).toHaveCount(2);
    await expect(h.training(page).locator('.set:not(.done)')).toHaveCount(1);
    await finishToStart(page);

    const startShowsTheDayAsDone = async () => {
      await expect(h.homeName(page)).toHaveText('B');
      await expect(home(page).locator('.hfoot .sub')).toHaveText('Heute trainiert: A');
      await expect(h.pausedBar(page)).toBeHidden();
    };
    await startShowsTheDayAsDone();
    await h.reopen(page);
    await startShowsTheDayAsDone();
    const saved = await h.savedHistory(page);
    expect(saved.map(s => s.dayName)).toEqual(['A']);
    expect(saved[0].exercises.map(e => e.sets)).toEqual([[{ reps: 10, weight: 50 }, { reps: 8, weight: 55 }]]);
    expect(await page.evaluate(d => new Date(d).toDateString() === new Date().toDateString(), saved[0].date)).toBe(true);
  });

  test('A record stays available under PRs', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y'] }],
      history: [{ day: 'A', daysAgo: 7, sets: { X: [[20, 10], [17.5, 10]], Y: [[30, 10]] } }],
      pausedDay: 'A', pausedSets: { X: [[22.5, 8]], Y: [[30, 10]] },
    }));
    await h.resumeTraining(page);
    await finishToStart(page);
    await expect(home(page)).not.toContainText(/Max|PR|22,5/);

    await openPRs(page);
    const card = label => page.locator('#prs-body .card').filter({ has: page.getByText(label, { exact: true }) });
    await expect(card('Letzte 4 Wochen').locator('.r')).toHaveCount(1);
    await expect(card('Letzte 4 Wochen').locator('.r-n')).toContainText('X');
    await expect(card('Letzte 4 Wochen').locator('.r-n')).toContainText('+2,5 kg');
    await expect(card('Letzte 4 Wochen').locator('.r-v')).toHaveText('22,5kg');
    // Y kept its weight and is no new record
    await expect(card('Übrige Bestwerte').locator('.r-n')).toContainText('Y');
  });

  test('A first weight stays among the other best values', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }],
      pausedDay: 'A', pausedSets: { X: [[15, 10]] },
    }));
    await h.resumeTraining(page);
    await finishToStart(page);
    await openPRs(page);
    const cards = page.locator('#prs-body .card');
    await expect(cards).toHaveCount(1);
    await expect(cards.locator('.ch .eb')).toHaveText('Übrige Bestwerte');
    await expect(cards.locator('.r .r-n')).toContainText('X');
    await expect(cards.locator('.r .r-v')).toHaveText('15kg');
    await expect(page.locator('#prs-body')).not.toContainText('Letzte 4 Wochen');
    await expect(page.locator('#prs-body')).not.toContainText('+');
  });

  test('A backdated training belongs to its original date', async ({ page }) => {
    await openOnWednesday(page, [{ day: 'A', daysAgo: 9 }]);
    await finishToStart(page);
    expect(await h.cellColour(h.stripCell(page, MONDAY))).toBe(await h.dayColour(page, 'A'));
    expect(await h.stripCellEmpty(page, 0)).toBe(true);
    await expect(home(page)).not.toContainText('Heute trainiert');
    const saved = await h.savedHistory(page);
    expect(saved).toHaveLength(2);
    expect(new Date(saved[0].date).toLocaleDateString('sv-SE', { timeZone: 'Europe/Vienna' })).toBe('2027-01-04');
  });

  test('A backdated entry leaves today\'s training visible', async ({ page }) => {
    await openOnWednesday(page, [{ day: 'B', daysAgo: 0 }, { day: 'A', daysAgo: 9 }]);
    await finishToStart(page);
    await expect(home(page).locator('.hfoot .sub')).toHaveText('Heute trainiert: B');
    expect(await h.cellColour(h.stripCell(page, MONDAY))).toBe(await h.dayColour(page, 'A'));
    expect(await h.cellColour(h.stripCell(page, 0))).toBe(await h.dayColour(page, 'B'));
  });
});
