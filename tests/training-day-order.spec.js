// @ts-check
const { test, expect } = require('@playwright/test');
const { makeDb, openTab, openPlanWith, dayNames, dayCard, finger, headerPoint, hold, dragTo, dropped, moveDay } = require('./helpers');

const lifted = page => page.locator('#plan-days .plan-day-block.lift');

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
    await moveDay(page, 'C', 'above', 'B');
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
    await dayCard(page, 'B').locator('.plan-day-titles').tap();
    await expect(dayCard(page, 'B').locator('.plan-ex-name')).toHaveText('Übung B');
    await expect(dayCard(page, 'B').locator('.plan-ex-name')).toBeVisible();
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
    await dayCard(page, 'A').locator('.plan-day-titles').tap();
    const row = await dayCard(page, 'A').locator('.plan-ex-name').boundingBox();
    const f = await finger(page);
    await f.down(row.x + row.width / 2, row.y + row.height / 2);
    await page.waitForTimeout(600);
    await expect(lifted(page)).toHaveCount(0);
    await f.up();
    expect(await dayNames(page)).toEqual(['A', 'B', 'C']);
  });
});

test.describe('Feedback while a day is being moved', () => {
  test('Held day lifts and the list collapses', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await dayCard(page, 'A').locator('.plan-day-titles').tap();
    await expect(dayCard(page, 'A').locator('.plan-day-body')).toBeVisible();
    const f = await hold(page, 'C');
    await expect(lifted(page).locator('.plan-day-name')).toHaveText('C');
    for (const name of ['A', 'B', 'C']) await expect(dayCard(page, name).locator('.plan-day-body')).toBeHidden();
    await expect(page.locator('#plan-days .plan-day-ph')).toBeVisible();
    // the gap is where C was: after B
    expect(await gapOrder(page)).toEqual(['A', 'B', 'gap']);
    await f.up();
    await dropped(page);
  });

  test('Gap follows the held day', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'C');
    await dragTo(page, f, 'above', 'B');
    expect(await gapOrder(page)).toEqual(['A', 'gap', 'B']);
    await f.up();
    await dropped(page);
  });

  test('Moved day is marked after the drop', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'C');
    await dragTo(page, f, 'above', 'B');
    await f.up();
    await expect(page.locator('#plan-days .plan-day-block.landed .plan-day-name')).toHaveText('C');
    expect(await markRuns(page)).toBe(true);
    expect(await dayNames(page)).toEqual(['A', 'C', 'B']);
    await dropped(page);

    // The mark is also there with reduced motion, only without the fade.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const again = await hold(page, 'B');
    await dragTo(page, again, 'above', 'C');
    await again.up();
    await expect(page.locator('#plan-days .plan-day-block.landed .plan-day-name')).toHaveText('B');
    expect(await markRuns(page)).toBe(true);
  });

  test('Open day is open again after the drop', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    await dayCard(page, 'A').locator('.plan-day-titles').tap();
    await moveDay(page, 'C', 'above', 'B');
    await expect(dayCard(page, 'A').locator('.plan-ex-name')).toBeVisible();
    await expect(dayCard(page, 'A').locator('.plan-ex-name')).toHaveText('Übung A');
  });

  test('No mark when nothing moved', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'] }));
    const f = await hold(page, 'B');
    await f.up();
    await dropped(page);
    await expect(page.locator('#plan-days .plan-day-block.landed')).toHaveCount(0);
  });
});

test.describe('Suggested next day follows the new order', () => {
  test('Suggestion changes right after reordering', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 1 }] }));
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .focus-name')).toHaveText('B');
    await openTab(page, 'screen-plan');
    await moveDay(page, 'C', 'above', 'B');
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .focus-name')).toHaveText('C');
  });

  test('Moving the last trained day moves the suggestion with it', async ({ page }) => {
    await openPlanWith(page, makeDb({ days: ['A', 'B', 'C', 'D'], history: [{ day: 'B', daysAgo: 1 }] }));
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .focus-name')).toHaveText('C');
    await openTab(page, 'screen-plan');
    await moveDay(page, 'B', 'below', 'D');
    expect(await dayNames(page)).toEqual(['A', 'C', 'D', 'B']);
    await openTab(page, 'screen-home');
    await expect(page.locator('#screen-home .focus-name')).toHaveText('A');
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
    await expect(page.locator('#prog-body .grp-h .sec-l')).toHaveText(['C', 'A', 'B']);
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
    await expect(dayCard(page, 'B').locator('.plan-day-meta')).toHaveText('Im laufenden Training, danach wieder bearbeitbar');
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
    await expect(page.locator('#screen-workout .exercise-name')).toHaveText(['Übung B']);
    await expect(page.locator('#screen-workout .set-row')).toHaveCount(3);
    const logged = page.locator('#screen-workout .set-row.done');
    await expect(logged).toHaveCount(2);
    // the values of the two logged sets, as seeded in helpers.js
    await expect(logged.nth(0).locator('.weight-widget .num-input')).toHaveValue('50');
    await expect(logged.nth(0).locator('.reps-widget .num-input')).toHaveValue('10');
    await expect(logged.nth(1).locator('.weight-widget .num-input')).toHaveValue('55');
    await expect(logged.nth(1).locator('.reps-widget .num-input')).toHaveValue('8');
  });
});

/** Order of the days and the gap while a day is held. The lifted card itself is left out. */
async function gapOrder(page) {
  return page.locator('#plan-days').evaluate(list => [...list.children]
    .filter(c => !c.classList.contains('lift'))
    .map(c => c.classList.contains('plan-day-ph') ? 'gap' : c.querySelector('.plan-day-name').textContent));
}

/** True while the marked day really shows its mark: the class alone would also pass with the animation switched off. */
async function markRuns(page) {
  return page.locator('#plan-days .plan-day-block.landed').evaluate(el => getComputedStyle(el).animationName === 'plan-day-landed');
}

async function openKonsistenz(page) {
  await openTab(page, 'screen-analytics');
  await page.locator('#screen-analytics [onclick="openKons()"]').tap();
  await expect(page.locator('#screen-kons')).toHaveClass(/active/);
}

/** Tiles and week rows of Konsistenz, without the legend. */
async function konsistenzValues(page) {
  return page.locator('#kons-body').evaluate(body => ({
    tiles: [...body.querySelectorAll('.tile')].map(t => t.textContent.replace(/\s+/g, ' ').trim()),
    weeks: [...body.querySelectorAll('.krow')].map(r => r.outerHTML),
  }));
}
