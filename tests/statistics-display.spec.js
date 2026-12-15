// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

/** Opens a screen of the statistics through its card on the Statistik tab. */
async function openStat(page, card, screen) {
  await h.openTab(page, 'screen-analytics');
  await page.locator('#screen-analytics .card').filter({ hasText: card }).locator('.ch').tap();
  await expect(page.locator(`#${screen}`)).toHaveClass(/active/);
}
const openProgression = page => openStat(page, 'Progression', 'screen-prog');
const openPRs = page => openStat(page, 'PRs', 'screen-prs');
const openKonsistenz = page => openStat(page, 'Konsistenz', 'screen-kons');

/** The row of an exercise in a list of the statistics. */
const statRow = (page, screen, name) =>
  page.locator(`#${screen} .r`).filter({ has: page.locator('.r-n', { hasText: new RegExp(`^${name}`) }) });
/** The trend of an exercise in "Progression": the number at the end of its row. */
const trend = (page, name) => statRow(page, 'screen-prog', name).locator('> span').last();

const channels = c => (c.match(/[\d.]+/g) || []).map(Number);
const isGreen = c => { const [r, g, b] = channels(c); return g > 150 && g - Math.max(r, b) > 60; };

// One set per training: [weight, reps] 30 days ago and 2 days ago.
const twice = (name, before, now) => ({
  days: [{ name: 'A', exercises: [name] }],
  history: [{ day: 'A', daysAgo: 30, sets: { [name]: [before] } }, { day: 'A', daysAgo: 2, sets: { [name]: [now] } }],
});

test.describe('An exercise in the statistics shows its day', () => {
  test('PRs rows carry the rail of their day', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }, { name: 'B', exercises: ['Y'] }],
      history: [
        { day: 'A', daysAgo: 10, sets: { X: [[30, 8]] } }, { day: 'A', daysAgo: 3, sets: { X: [[32.5, 8]] } },
        { day: 'B', daysAgo: 9, sets: { Y: [[20, 8]] } }, { day: 'B', daysAgo: 2, sets: { Y: [[22.5, 8]] } },
      ],
    }));
    await openPRs(page);
    await expect(statRow(page, 'screen-prs', 'X')).toContainText('32,5');
    expect(await h.railColour(statRow(page, 'screen-prs', 'X'))).toBe(await h.poolColour(page, 1));
    expect(await h.railColour(statRow(page, 'screen-prs', 'Y'))).toBe(await h.poolColour(page, 2));
  });

  test('Progression groups carry the rail once', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X1', 'X2'] }, { name: 'B', exercises: ['Y1', 'Y2'] }],
      history: [{ day: 'A', daysAgo: 10 }, { day: 'B', daysAgo: 9 }, { day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 2 }],
    }));
    await openProgression(page);
    const groups = page.locator('#prog-body .card');
    await expect(groups).toHaveCount(2);
    for (const [i, day] of ['A', 'B'].entries()) {
      const group = groups.nth(i);
      await expect(group.locator('.ch')).toHaveText(day);
      expect(await h.railColour(group)).toBe(await h.poolColour(page, i + 1));
      await expect(group.locator('.dr:visible')).toHaveCount(1);
      await expect(group.locator('.r')).toHaveCount(2);
      for (const row of await group.locator('.r').all()) expect(await h.railColour(row)).toBeNull();
    }
  });

  test('Exercise screen carries the rail of its day', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: ['Q', { name: 'A', exercises: ['X'] }],
      history: [{ day: 'A', daysAgo: 10 }, { day: 'A', daysAgo: 3 }],
    }));
    await openProgression(page);
    await statRow(page, 'screen-prog', 'X').tap();
    const header = page.locator('#screen-stat-ex .hdr');
    await expect(page.locator('#screen-stat-ex')).toHaveClass(/active/);
    await expect(header.locator('.hdr-t')).toHaveText('X');
    expect(await h.railColour(header)).toBe(await h.poolColour(page, 2));
    // next to the name: left of it, at its height
    const [rail, name] = [await header.locator('.dr').boundingBox(), await header.locator('.hdr-t').boundingBox()];
    expect(rail.x + rail.width).toBeLessThanOrEqual(name.x);
    expect(name.x - (rail.x + rail.width)).toBeLessThan(20);
    expect(rail.y).toBeLessThan(name.y + name.height);
    expect(rail.y + rail.height).toBeGreaterThan(name.y);
  });
});

test.describe('A trend is a number in the colour of its direction', () => {
  test('Rising, unchanged and falling values', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y', 'Z'] }, 'B', 'C'],
      history: [
        { day: 'A', daysAgo: 30, sets: { X: [[50, 10]], Y: [[50, 10]], Z: [[50, 10]] } },
        { day: 'A', daysAgo: 2, sets: { X: [[52.5, 10]], Y: [[50, 10]], Z: [[47.5, 10]] } },
      ],
    }));
    await openProgression(page);
    const days = await h.dayColours(page);
    await expect(trend(page, 'X')).toHaveText('+2,5 kg');
    await expect(trend(page, 'Y')).toHaveText('gleich');
    await expect(trend(page, 'Z')).toHaveText('−2,5 kg');
    const [up, same, down] = await Promise.all(['X', 'Y', 'Z'].map(n => h.textColour(trend(page, n))));
    expect(isGreen(up)).toBe(true);
    expect(h.isNeutral(same)).toBe(true);
    expect(h.isRed(down)).toBe(true);
    for (const colour of [up, same, down]) expect(days).not.toContain(colour);
  });

  test('More reps at the same weight is a rise', async ({ page }) => {
    await h.openWith(page, h.makeDb(twice('X', [50, 8], [50, 10])));
    await openProgression(page);
    await expect(trend(page, 'X')).toHaveText('+2 Wdh');
    expect(isGreen(await h.textColour(trend(page, 'X')))).toBe(true);
  });
});

test.describe('Konsistenz shows its figures above the weeks', () => {
  test('Figures stand in one bar', async ({ page }) => {
    // Trainings per rolling week, the current one first: 3 in the last 7 days,
    // 5 in two weeks, 46 in 12 weeks, which is 3,8 per week.
    const perWeek = [3, 5, 5, 4, 4, 4, 4, 4, 4, 3, 3, 3];
    const names = ['A', 'B', 'C', 'D', 'E'];
    const history = perWeek.flatMap((n, w) => Array.from({ length: n }, (_, i) => ({ day: names[i], daysAgo: w * 7 + 6 - i })));
    await h.openWith(page, h.makeDb({ days: names, history }));
    await openKonsistenz(page);
    const figures = page.locator('#kons-body .figs > div');
    expect((await figures.allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()))
      .toEqual(['3/5 letzte 7 Tage', '3,8 Ø pro Woche', '2/12 Wochen im Soll']);
    // one bar: side by side at one height, above the weeks
    const boxes = await Promise.all([0, 1, 2].map(i => figures.nth(i).boundingBox()));
    expect(new Set(boxes.map(b => Math.round(b.y))).size).toBe(1);
    expect(boxes[0].x).toBeLessThan(boxes[1].x);
    expect(boxes[1].x).toBeLessThan(boxes[2].x);
    const firstWeek = await page.locator('#kons-body .krow').first().boundingBox();
    expect(boxes[0].y + boxes[0].height).toBeLessThanOrEqual(firstWeek.y);
  });

  test('Cells show which day was trained', async ({ page }) => {
    // The three dates of the scenario are 3, 2 and 1 days ago.
    await h.openWith(page, h.makeDb({
      days: ['A', 'B'],
      history: [{ day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 2 }, { rest: true, daysAgo: 1 }],
    }));
    await openKonsistenz(page);
    const days = await h.dayColours(page);
    expect(await h.cellColour(h.konsCell(page, 3))).toBe(await h.poolColour(page, 1));
    expect(await h.cellColour(h.konsCell(page, 2))).toBe(await h.poolColour(page, 2));
    const rest = await h.cellColour(h.konsCell(page, 1));
    expect(rest).toBe(await h.restColour(page));
    expect(h.isNeutral(rest)).toBe(true);
    expect(days).not.toContain(rest);
    // dark: a thin veil, darker than the grey of another plan
    expect(channels(rest)[3]).toBeLessThan(0.3);
    // it does not count: the week has 2 trainings, not 3
    await expect(page.locator('#kons-body .krow.cur .kn')).toContainText('2/2');
    expect(await h.konsRestColour(page)).toBe(rest);
  });

  test('Training of another plan is grey', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: ['A', 'B'],
      otherPlans: [{ id: 'p2', name: 'Q', days: ['Q1'] }],
      history: [{ plan: 'p2', day: 'Q1', daysAgo: 35 }, { day: 'A', daysAgo: 3 }],
    }));
    await openKonsistenz(page);
    // 35 days ago: the newest date of the sixth week from the top
    const cell = page.locator('#kons-body .krow:not(.head)').nth(5).locator('> i').nth(6);
    const colour = await h.cellColour(cell);
    expect(colour).toBe(h.OTHER_PLAN);
    expect(h.isNeutral(colour)).toBe(true);
    expect(await h.dayColours(page)).not.toContain(colour);
    const legend = page.locator('#kons-body span', { hasText: 'Anderer Plan' });
    await expect(legend).toBeVisible();
    expect(await h.cellColour(legend.locator('i'))).toBe(colour);
  });
});
