// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const home = page => page.locator('#screen-home');
const finish = page => page.locator('#screen-finish');
/** A figure of the finish screen by its label: the value as the user reads it, e.g. "24 min". */
async function figure(page, label) {
  const cell = finish(page).locator('.figs > div').filter({ has: page.locator('span', { hasText: new RegExp(`^${label}$`) }) });
  if (!(await cell.count())) return null;
  const value = await cell.locator('b').evaluate(b => [...b.childNodes].map(n => n.textContent.trim()).join(' ').trim());
  return value;
}
/** The exercises the finish screen lists as new maximum weights: [name, weight]. */
async function newMaxima(page) {
  const rows = finish(page).locator('.card .r');
  const out = [];
  for (const row of await rows.all()) {
    out.push([
      await row.locator('.r-n').evaluate(n => n.firstChild.textContent.trim()),
      (await row.locator('.r-n small').innerText()).trim(),
      await row.locator('.r-v').evaluate(v => [...v.childNodes].map(n => n.textContent.trim()).join(' ').trim()),
    ]);
  }
  return out;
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

test.describe('The finish screen sums up the training', () => {
  test('Finish screen shows three figures', async ({ page }) => {
    // 10 sets: 5 × 10 × 20 kg, 4 × 10 × 15 kg, 1 × 1 × 103 kg = 1.703 kg
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y'] }],
      exercises: { X: { sets: 5 }, Y: { sets: 5 } },
      pausedDay: 'A', pausedAtSeconds: 24 * 60 + 10,
      pausedSets: {
        X: [[20, 10], [20, 10], [20, 10], [20, 10], [20, 10]],
        Y: [[15, 10], [15, 10], [15, 10], [15, 10], [103, 1]],
      },
    }));
    await h.resumeTraining(page);
    await expect(h.loggedSets(page)).toHaveCount(10);
    await h.finishTraining(page);
    await expect(finish(page)).toContainText('Training beendet');
    await expect(finish(page).locator('.h-name')).toHaveText('A');
    const today = await page.evaluate(() => new Date().toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }));
    await expect(finish(page)).toContainText(today);
    expect(await figure(page, 'Sets')).toBe('10');
    expect(await figure(page, 'Dauer')).toBe('24 min');
    expect(await figure(page, 'Volumen')).toBe('1.703 kg');
    expect(await figure(page, 'Übungen')).toBeNull();
    await expect(finish(page)).not.toContainText('Übungen');
  });

  test('Zurück zum Start shows the training as done', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], pausedDay: 'A' }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    await finish(page).getByText('Zurück zum Start', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await expect(home(page).locator('.hfoot .sub')).toHaveText('Heute trainiert: A');
  });
});

test.describe('The finish screen lists new maximum weights', () => {
  const day = { days: [{ name: 'A', exercises: ['X', 'Y'] }] };

  test('New maximum weights are listed', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      ...day,
      history: [{ day: 'A', daysAgo: 7, sets: { X: [[20, 10], [17.5, 10]], Y: [[30, 10]] } }],
      pausedDay: 'A', pausedSets: { X: [[22.5, 8]], Y: [[30, 10]] },
    }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    expect(await newMaxima(page)).toEqual([['X', 'Neues Max. Gewicht', '22,5 kg']]);
    await expect(finish(page).locator('.card .r')).not.toContainText(['Y']);
  });

  test('No new maximum weight shows no list', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }],
      history: [{ day: 'A', daysAgo: 7, sets: { X: [[20, 10]] } }],
      pausedDay: 'A', pausedSets: { X: [[20, 10], [20, 9]] },
    }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    expect(await figure(page, 'Sets')).toBe('2');
    expect(await figure(page, 'Dauer')).not.toBeNull();
    expect(await figure(page, 'Volumen')).toBe('380 kg');
    await expect(finish(page).locator('.card .r')).toHaveCount(0);
    await expect(finish(page)).not.toContainText('Neues Max. Gewicht');
  });

  test('First training of an exercise is no new maximum weight', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }],
      pausedDay: 'A', pausedSets: { X: [[15, 10]] },
    }));
    await h.resumeTraining(page);
    await h.finishTraining(page);
    await expect(finish(page).locator('.card .r')).toHaveCount(0);
    await expect(finish(page)).not.toContainText('X');
    // the screen "PRs" has X among the other best values, not as a new maximum weight
    await finish(page).getByText('Zurück zum Start', { exact: true }).tap();
    await h.openTab(page, 'screen-analytics');
    await page.locator('#analytics-body').getByText('PRs', { exact: false }).first().tap();
    await expect(page.locator('#screen-prs')).toHaveClass(/active/);
    const cards = page.locator('#prs-body .card');
    await expect(cards).toHaveCount(1);
    await expect(cards.locator('.ch .eb')).toHaveText('Übrige Bestwerte');
    await expect(cards.locator('.r .r-n')).toContainText('X');
    await expect(page.locator('#prs-body')).not.toContainText('Letzte 4 Wochen');
    await expect(page.locator('#prs-body')).not.toContainText('+');
  });
});

test.describe('A training added for a past day shows no duration', () => {
  test('Finish screen of an added training has two figures', async ({ page }) => {
    const five = (kg) => [1, 2, 3, 4, 5].map(() => [kg, 10]);
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y'] }],
      exercises: { X: { sets: 5 }, Y: { sets: 5 } },
      history: [{ day: 'A', daysAgo: 9, sets: { X: five(20), Y: five(15) } }],
    }));
    await h.openBacklog(page, h.LAST_SATURDAY);
    await h.sheet(page).locator('.rows .r', { hasText: 'A' }).tap();
    await expect(h.loggedSets(page)).toHaveCount(10);
    await h.finishTraining(page);
    await expect(finish(page)).toContainText((await h.dateTexts(page, h.LAST_SATURDAY)).long);
    expect(await figure(page, 'Sets')).toBe('10');
    expect(await figure(page, 'Volumen')).toBe('1.750 kg');
    expect(await figure(page, 'Dauer')).toBeNull();
    await expect(finish(page)).not.toContainText('Dauer');
    await expect(finish(page)).not.toContainText('min');
  });
});
