// @ts-check
const { test, expect } = require('@playwright/test');
const { makeDb, openTab, openPlanWith, dayNames, dayCard, finger, headerPoint, hold, dragTo, dropped, moveDay } = require('./helpers');

const { segment, holdGrip } = require('./helpers');
const lifted = page => page.locator('.seg-i.lift');

test.describe('Reorder training days in the Plan tab', () => {
  test('Move a day to an earlier position', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E'] }));
    await moveDay(page, 'C', 'above', 'B');
    expect(await dayNames(page)).toEqual(['A', 'C', 'B', 'D', 'E']);
  });

  test('Move a day to the end', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await moveDay(page, 'A', 'below', 'C');
    expect(await dayNames(page)).toEqual(['B', 'C', 'A']);
  });

  test('New order survives a reload', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E'] }));
    const f = await hold(page, 'C');
    await dragTo(page, f, 'above', 'B');
    await f.up();
    // Reload on release, before the landing animation ends.
    await page.reload();
    await openTab(page, 'screen-plan');
    expect(await dayNames(page)).toEqual(['A', 'C', 'B', 'D', 'E']);
  });

  test('Releasing at the original position changes nothing', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'B');
    await f.up();
    await dropped(page);
    expect(await dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Short tap opens a day', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await segment(page,'B').tap();
    await expect(dayCard(page, 'B').locator('.pex-n')).toHaveText('Übung B');
    await expect(dayCard(page, 'B').locator('.pex-n')).toBeVisible();
    expect(await dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Moving the finger right after touching scrolls the list', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D', 'E'] }));
    const f = await finger(page);
    const p = await headerPoint(page, 'C');
    await f.down(p.x, p.y);
    await f.moveTo(p.x, p.y - 60, 4);
    // longer than the hold time, the finger is still down
    await page.waitForTimeout(500);
    await expect(lifted(page)).toHaveCount(0);
    await f.up();
    expect(await dayNames(page)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  test('Press and hold inside an open day does not lift the day', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await segment(page,'A').tap();
    const row = await dayCard(page, 'A').locator('.pex-n').boundingBox();
    const f = await finger(page);
    await f.down(row.x + row.width / 2, row.y + row.height / 2);
    await page.waitForTimeout(600);
    await expect(lifted(page)).toHaveCount(0);
    await f.up();
    expect(await dayNames(page)).toEqual(['A', 'B', 'C']);
  });

  test('Holding a segment while selecting a superset does not lift it', async ({page}) => {
    await openPlanWith(page, makeDb({days:[{name:'A', exercises:['X','Y']},'B','C']}));
    await holdGrip(page,'A','X');
    const f = await finger(page), p = await headerPoint(page,'B');
    await f.down(p.x,p.y);
    await page.waitForTimeout(500);
    await expect(lifted(page)).toHaveCount(0);
    await f.up();
    expect(await dayNames(page)).toEqual(['A','B','C']);
  });
});

test.describe('Feedback while a segment is being moved', () => {
  test('Held segment lifts and neighbours make room', async ({page}) => {
    await openPlanWith(page, makeDb({days:['A','B','C']}));
    const before = await headerPoint(page,'B');
    const f = await hold(page,'C');
    await expect(lifted(page)).toHaveAttribute('aria-label','C');
    await dragTo(page,f,'above','B');
    await expect.poll(async () => (await headerPoint(page,'B')).x).toBeGreaterThan(before.x+30);
    await expect(page.locator('.pday-ph')).toHaveCount(0);
    await expect(dayCard(page,'A')).toBeVisible();
    await f.up();
    await dropped(page);
  });

  test('Moved segment is marked after the drop', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'C');
    await dragTo(page, f, 'above', 'B');
    await f.up();
    await expect(page.locator('.seg-i.landed')).toHaveAttribute('aria-label','C');
    expect(await markRuns(page)).toBe(true);
    expect(await dayNames(page)).toEqual(['A', 'C', 'B']);
    await dropped(page);

    // The mark is also there with reduced motion, only without the fade.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const again = await hold(page, 'B');
    await dragTo(page, again, 'above', 'C');
    await again.up();
    await expect(page.locator('.seg-i.landed')).toHaveAttribute('aria-label','B');
    expect(await markRuns(page)).toBe(true);
  });

  test('Open day stays open after another day is moved', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await segment(page,'A').tap();
    await moveDay(page, 'C', 'above', 'A');
    expect(await dayNames(page)).toEqual(['C', 'A', 'B']);
    await expect(dayCard(page, 'A').locator('.pday-m')).toContainText('Tag 2 von 3');
    await expect(segment(page, 'A')).toHaveAttribute('aria-current', 'true');
    await expect(dayCard(page, 'A').locator('.pex-n')).toBeVisible();
    await expect(dayCard(page, 'A').locator('.pex-n')).toHaveText('Übung A');
  });

  test('No mark when nothing moved', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'B');
    await f.up();
    await dropped(page);
    await expect(page.locator('.seg-i.landed')).toHaveCount(0);
  });
});

test.describe('Suggested next day follows the new order', () => {
  test('Suggestion changes right after reordering', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 1 }] }));
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('B');
    await openTab(page, 'screen-plan');
    await moveDay(page, 'C', 'above', 'B');
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('C');
  });

  test('Moving the last trained day moves the suggestion with it', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D'], history: [{ day: 'B', daysAgo: 1 }] }));
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('C');
    await openTab(page, 'screen-plan');
    await moveDay(page, 'B', 'below', 'D');
    expect(await dayNames(page)).toEqual(['A', 'C', 'D', 'B']);
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .h-name')).toHaveText('A');
  });
});

// Each day trained twice, so every exercise has a progression and the weeks have entries.
const trained = [
  { day: 'A', daysAgo: 10 }, { day: 'B', daysAgo: 9 }, { day: 'C', daysAgo: 8 },
  { day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 2 }, { day: 'C', daysAgo: 1 },
];

test.describe('Statistics follow the new order', () => {
  test('Progression lists the days in the new order', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], history: trained }));
    await moveDay(page, 'C', 'above', 'A');
    await openTab(page, 'screen-analytics');
    await page.locator('#screen-analytics [onclick="openProg()"]').tap();
    await expect(page.locator('#screen-prog')).toHaveClass(/active/);
    await expect(page.locator('#prog-body .card .ch .eb')).toHaveText(['C', 'A', 'B']);
  });

  test('Konsistenz legend lists the days in the new order', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], history: trained }));
    await moveDay(page, 'C', 'above', 'A');
    await openKonsistenz(page);
    await expect(page.locator('#kons-body .kleg span')).toHaveText(['C', 'A', 'B']);
  });

  test('Konsistenz values stay the same', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], history: trained }));
    await openKonsistenz(page);
    const before = await konsistenzValues(page);
    expect(before.tiles.length).toBe(3);
    expect(before.weeks.length).toBeGreaterThan(1);
    await openTab(page, 'screen-plan');
    await moveDay(page, 'C', 'above', 'A');
    await openKonsistenz(page);
    expect(await konsistenzValues(page)).toEqual(before);
  });
});

test.describe('Reordering while a workout is paused', () => {
  test('Day of the paused workout can be moved', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await moveDay(page, 'B', 'below', 'C');
    expect(await dayNames(page)).toEqual(['A', 'C', 'B']);
    await expect(dayCard(page, 'B').locator('.pday-m')).toHaveText('Im laufenden Training, danach wieder bearbeitbar');
  });

  test('Another day can be moved while a workout is paused', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await moveDay(page, 'C', 'above', 'A');
    expect(await dayNames(page)).toEqual(['C', 'A', 'B']);
  });

  test('Paused workout is unchanged after reordering', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], pausedDay: 'B' }));
    await moveDay(page, 'B', 'below', 'C');
    await page.locator('#mini').tap();
    await expect(page.locator('#screen-workout .ex-n')).toHaveText(['Übung B']);
    await expect(page.locator('#screen-workout .set')).toHaveCount(3);
    const logged = page.locator('#screen-workout .set.done');
    await expect(logged).toHaveCount(2);
    // the values of the two logged sets, as seeded in helpers.js
    await expect(logged.nth(0).locator('.step.kg .step-v')).toHaveValue('50');
    await expect(logged.nth(0).locator('.step.reps .step-v')).toHaveValue('10');
    await expect(logged.nth(1).locator('.step.kg .step-v')).toHaveValue('55');
    await expect(logged.nth(1).locator('.step.reps .step-v')).toHaveValue('8');
  });
});

/** True while the marked day really shows its mark: the class alone would also pass with the animation switched off. */
async function markRuns(page) {
  return page.locator('.seg-i.landed').evaluate(el => getComputedStyle(el).animationName === 'seg-landed');
}

async function openKonsistenz(page) {
  await openTab(page, 'screen-analytics');
  await page.locator('#screen-analytics [onclick="openKons()"]').tap();
  await expect(page.locator('#screen-kons')).toHaveClass(/active/);
}

/** Tiles and week rows of Konsistenz, without the legend. */
async function konsistenzValues(page) {
  return page.locator('#kons-body').evaluate(body => ({
    tiles: [...body.querySelectorAll('.figs > div')].map(t => t.textContent.replace(/\s+/g, ' ').trim()),
    weeks: [...body.querySelectorAll('.krow')].map(r => r.outerHTML),
  }));
}
