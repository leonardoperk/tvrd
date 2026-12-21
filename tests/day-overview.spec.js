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

const tlCells = (page, name) => row(page, name).locator('.tl-cells .cell');
const tlHead = page => page.locator('#days-tl-head');

test.describe('A day card shows a 14-day timeline of its trainings', () => {
  test("Completed trainings of the last 14 days fill the day's cells", async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [
        { day: 'A', daysAgo: 10 },
        { day: 'A', daysAgo: 2 },
        { day: 'B', daysAgo: 0 },
      ],
    }));

    const headLabels = tlHead(page).locator('div');
    await expect(tlHead(page)).toBeVisible();
    await expect(headLabels).toHaveCount(14);

    const colA = await h.dayColour(page, 'A');
    const colB = await h.dayColour(page, 'B');
    const cellsA = tlCells(page, 'A');
    const cellsB = tlCells(page, 'B');
    await expect(cellsA).toHaveCount(14);
    await expect(cellsB).toHaveCount(14);

    for (let i = 0; i < 14; i++) {
      if (i === 3 || i === 11) {
        await expect(cellsA.nth(i)).not.toHaveClass(/\be\b/);
        expect(await h.cellColour(cellsA.nth(i))).toBe(colA);
      } else {
        await expect(cellsA.nth(i)).toHaveClass(/\be\b/);
        expect(await h.cellColour(cellsA.nth(i))).not.toBe(colA);
      }
      if (i === 13) {
        await expect(cellsB.nth(i)).not.toHaveClass(/\be\b/);
        expect(await h.cellColour(cellsB.nth(i))).toBe(colB);
      } else {
        await expect(cellsB.nth(i)).toHaveClass(/\be\b/);
        expect(await h.cellColour(cellsB.nth(i))).not.toBe(colB);
      }
    }

    // All 14 weekday header labels match local calendar days ending today,
    // highlight today, split into two 7-day windows, and align with the cells.
    const expectedLabels = await page.evaluate(() => {
      const wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const out = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        out.push(wd[d.getDay()]);
      }
      return out;
    });
    expect(await headLabels.allTextContents()).toEqual(expectedLabels);
    await expect(headLabels.nth(13)).toHaveClass(/\btoday\b/);
    await expect(tlHead(page).locator('.today')).toHaveCount(1);

    const alignment = await page.evaluate(() => {
      const hRects = [...document.querySelectorAll('#days-tl-head div')].map(el => el.getBoundingClientRect());
      const cRects = [...document.querySelectorAll('#screen-overview .day')[0].querySelectorAll('.tl-cells .cell')].map(el => el.getBoundingClientRect());
      return {
        maxDiff: Math.max(...hRects.map((r, i) => Math.abs(r.left - cRects[i].left))),
        headGapNormal: hRects[1].left - hRects[0].right,
        headGapMid: hRects[7].left - hRects[6].right,
        cellGapNormal: cRects[1].left - cRects[0].right,
        cellGapMid: cRects[7].left - cRects[6].right,
      };
    });
    expect(alignment.maxDiff).toBeLessThanOrEqual(0.5);
    expect(alignment.headGapMid).toBeGreaterThan(alignment.headGapNormal + 2);
    expect(alignment.cellGapMid).toBeGreaterThan(alignment.cellGapNormal + 2);
  });

  test('Trainings older than 14 days do not fill a cell', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 14 }],
    }));
    await expect(row(page, 'A')).toContainText('vor 14 Tagen');
    const cellsA = tlCells(page, 'A');
    await expect(cellsA).toHaveCount(14);
    await expect(row(page, 'A').locator('.tl-cells .cell:not(.e)')).toHaveCount(0);
  });

  test('Untrained day shows 14 empty cells', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 2 }],
    }));
    await expect(row(page, 'C')).toContainText('Noch kein Training');
    await expect(tlCells(page, 'C')).toHaveCount(14);
    await expect(row(page, 'C').locator('.tl-cells .cell:not(.e)')).toHaveCount(0);
  });

  test('Backlogged training fills its date cell', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [] }));
    await h.openBacklog(page, 3);
    await h.sheet(page).locator('.rows .r').filter({ hasText: /^A$/ }).tap();
    await expect(h.training(page)).toBeVisible();
    await h.finishTraining(page);
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await h.openTab(page, 'screen-overview');

    const cellsA = tlCells(page, 'A');
    await expect(cellsA).toHaveCount(14);
    const colA = await h.dayColour(page, 'A');
    await expect(cellsA.nth(10)).not.toHaveClass(/\be\b/);
    expect(await h.cellColour(cellsA.nth(10))).toBe(colA);
    await expect(row(page, 'A').locator('.tl-cells .cell:not(.e)')).toHaveCount(1);
  });

  test('Active recovery and trainings of other plans do not fill a cell', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B'],
      otherPlans: [{ id: 'p2', name: 'Q', days: ['Q1'] }],
      history: [
        { rest: true, daysAgo: 1 },
        { plan: 'p2', day: 'Q1', daysAgo: 2 },
      ],
    }));
    for (const d of ['A', 'B']) {
      await expect(tlCells(page, d)).toHaveCount(14);
      await expect(tlCells(page, d).nth(12)).toHaveClass(/\be\b/);
      await expect(tlCells(page, d).nth(11)).toHaveClass(/\be\b/);
      await expect(row(page, d).locator('.tl-cells .cell:not(.e)')).toHaveCount(0);
    }
  });

  test("Paused training does not fill today's cell", async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      pausedDay: 'A',
    }));
    const cellsA = tlCells(page, 'A');
    await expect(cellsA).toHaveCount(14);
    await expect(cellsA.nth(13)).toHaveClass(/\be\b/);
    await expect(row(page, 'A').locator('.tl-cells .cell:not(.e)')).toHaveCount(0);
  });

  test('Tapping a cell opens the day detail', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 2 }],
    }));
    // Filled cell (2 days ago -> index 11)
    await expect(tlCells(page, 'A')).toHaveCount(14);
    await tlCells(page, 'A').nth(11).tap();
    await expect(page.locator('#screen-day-preview')).toHaveClass(/active/);
    await expect(page.locator('#preview-title')).toHaveText('A');

    // Back to Tage, then empty cell (13 days ago -> index 0)
    await page.locator('#screen-day-preview').getByLabel('Zurück').tap();
    await expect(page.locator('#screen-overview')).toHaveClass(/active/);
    await tlCells(page, 'A').nth(0).tap();
    await expect(page.locator('#screen-day-preview')).toHaveClass(/active/);
    await expect(page.locator('#preview-title')).toHaveText('A');
  });

  test('Weekday header stays visible when scrolling seven days', async ({ page }) => {
    await openTage(page, h.makeDb({
      days: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    }));
    await expect(tlHead(page)).toBeVisible();
    // Scroll #day-list all the way down so day G clears the floating tab bar.
    await page.locator('#day-list').evaluate(el => { el.scrollTop = el.scrollHeight; });
    await expect(row(page, 'G')).toBeVisible();
    await expect(tlHead(page)).toBeVisible();

    const scrollTop = await page.locator('#day-list').evaluate(el => el.scrollTop);
    expect(scrollTop).toBeGreaterThan(0);

    const headBox = await tlHead(page).boundingBox();
    const listBox = await page.locator('#day-list').boundingBox();
    const boxA = await row(page, 'A').boundingBox();
    expect(headBox).not.toBeNull();
    expect(listBox).not.toBeNull();
    expect(boxA).not.toBeNull();
    expect(boxA.y).toBeLessThan(listBox.y);
    expect(headBox.y).toBeGreaterThanOrEqual(0);
    expect(headBox.y + headBox.height).toBeLessThanOrEqual(listBox.y + 1);
  });

  test('Empty plan hides the weekday header', async ({ page }) => {
    await openTage(page, h.makeDb({ days: [] }));
    await expect(tlHead(page)).toHaveCount(1);
    await expect(tlHead(page)).toBeHidden();
    await expect(page.locator('#day-list')).toContainText('Noch kein Plan. Trainingstage legst du im Tab Plan an.');
  });
});
