// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

const home = page => page.locator('#screen-home');
const start = page => home(page).getByText('Training starten', { exact: true });
const rows = page => h.sheet(page).locator('.rows .r');
/** The rows marked as the day Start shows. */
const current = page => h.sheet(page).locator('.r[aria-current="true"]');

// B is suggested, C was last trained 4 days ago
const bNext = {
  days: ['A', 'B', { name: 'C', exercises: ['Z'] }],
  exercises: { Z: { sets: 3, reps: '8-10' } },
  history: [{ day: 'A', daysAgo: 2 }, { day: 'C', daysAgo: 4, sets: { Z: [[40, 9], [42.5, 8], [45, 7]] } }],
};

async function openDaysWith(page, db) {
  await h.openWith(page, db);
  await h.openDays(page);
}

/** Puts the finger on a row and pulls the sheet down. Many steps make a slow pull. */
async function pull(page, name, by, steps = 20) {
  const box = await h.dayRow(page, name).boundingBox();
  if (!box) throw new Error(`day ${name} has no row`);
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const f = await h.finger(page);
  await f.down(x, y);
  await f.moveTo(x, y + by, steps);
  await f.up();
}

test.describe('The days open from the name on Start', () => {
  test('Tap on the name opens the days', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await expect(h.homeName(page)).toHaveText('B');
    await h.openDays(page);
    await expect(rows(page)).toHaveCount(3);
    for (const [i, name] of ['A', 'B', 'C'].entries()) await expect(rows(page).nth(i)).toContainText(name);
    await expect(current(page)).toHaveCount(1);
    await expect(current(page)).toContainText('B');
    // the mark is seen, and it is no day colour
    const look = name => h.dayRow(page, name).locator('.r-n').evaluate(el => {
      const s = getComputedStyle(el);
      return { weight: +s.fontWeight, colour: s.color };
    });
    const b = await look('B'), a = await look('A');
    expect(b.weight).toBeGreaterThan(a.weight);
    expect(h.isNeutral(b.colour)).toBe(true);
  });

  test('Seven days fit without scrolling', async ({ page }) => {
    await openDaysWith(page, h.makeDb({ days: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }));
    await expect(rows(page)).toHaveCount(7);
    const sheet = await h.sheet(page).boundingBox();
    expect(sheet.y).toBeGreaterThan(0);
    for (let i = 0; i < 7; i++) await expect(rows(page).nth(i)).toBeInViewport({ ratio: 1 });
  });

  test('Plan with a single day offers no choice', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A'] }));
    await expect(h.homeName(page)).toHaveText('A');
    await expect(h.homeName(page).locator('svg')).toHaveCount(0);
    await h.homeName(page).tap();
    await page.waitForTimeout(400);
    await expect(h.sheet(page)).toHaveCount(0);
    // a second day brings the choice
    await h.openTab(page, 'screen-plan');
    await h.addDay(page, 'B');
    await h.openTab(page, 'screen-home');
    await h.openDays(page);
  });
});

test.describe('The days close without a choice', () => {
  test('Pulling down closes the sheet', async ({ page }) => {
    await openDaysWith(page, h.makeDb(bNext));
    await pull(page, 'C', 200);
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.homeName(page)).toHaveText('B');
    // opened again it stands at its place
    await h.openDays(page);
    await expect(h.dayRow(page, 'C')).toBeInViewport({ ratio: 1 });
  });

  test('Short pull springs back', async ({ page }) => {
    await openDaysWith(page, h.makeDb(bNext));
    const before = await h.sheet(page).boundingBox();
    await pull(page, 'C', 40);
    await page.waitForTimeout(100);
    await h.settled(h.sheet(page));
    expect(await h.sheet(page).boundingBox()).toEqual(before);
    await expect(current(page)).toContainText('B');
    await expect(h.homeName(page)).toHaveText('B');
  });

  test('Quick short pull closes the sheet', async ({ page }) => {
    await openDaysWith(page, h.makeDb(bNext));
    // The clock of the phone stands still, so the pull is quick on a slow machine too.
    await page.clock.setFixedTime(Date.now());
    await pull(page, 'C', 40, 1);
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.homeName(page)).toHaveText('B');
  });

  test('Tap beside the sheet closes it', async ({ page }) => {
    await openDaysWith(page, h.makeDb(bNext));
    await h.closeSheet(page);
    await expect(h.homeName(page)).toHaveText('B');
  });
});

test.describe('A tap on a day shows it on Start', () => {
  test('Chosen day shows on Start', async ({ page }) => {
    await openDaysWith(page, h.makeDb(bNext));
    await h.dayRow(page, 'C').tap();
    await expect(h.sheet(page)).toHaveCount(0);
    await expect(h.homeName(page)).toHaveText('C');
    await expect(home(page)).toContainText('Zuletzt vor 4 Tagen');
    await expect(home(page).locator('.card .r')).toHaveCount(1);
    await expect(home(page).locator('.card .r')).toHaveText(/Z\s*3×8-10/);
    expect(await h.fillColour(start(page))).toBe(await h.poolColour(page, 3));
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.training(page)).toHaveCount(0);
  });

  test('Training starten starts the chosen day', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await start(page).tap();
    await expect(h.training(page).locator('#workout-title')).toHaveText('C');
    const values = await h.training(page).locator('.set').evaluateAll(sets =>
      sets.map(s => Array.from(s.querySelectorAll('input'), i => +i.value)));
    expect(values).toEqual([[40, 9], [42.5, 8], [45, 7]]);
  });

  test('Chosen day without a training says Erstes Mal', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'B', daysAgo: 9 }, { day: 'A', daysAgo: 2 }] }));
    await expect(home(page)).not.toContainText('Erstes Mal');
    await h.pickDay(page, 'C');
    await expect(home(page).locator('.h-meta')).toHaveText('Erstes Mal');
  });

  test('Empfohlen stays on the suggested day after a choice', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await h.openDays(page);
    await expect(h.dayRow(page, 'B')).toContainText('Empfohlen');
    await expect(h.dayRow(page, 'C')).not.toContainText('Empfohlen');
    await expect(current(page)).toHaveCount(1);
    await expect(current(page)).toContainText('C');
  });

  test('Choosing the suggested day leads back', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await h.pickDay(page, 'B');
    expect(await h.fillColour(start(page))).toBe(await h.poolColour(page, 2));
  });
});

test.describe('A choice lasts until a training is finished', () => {
  test('Finished training ends the choice', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await start(page).tap();
    await h.finishTraining(page);
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await expect(h.homeName(page)).toHaveText('A');
    await expect(home(page)).toContainText('Heute trainiert: C');
  });

  test('Discarded training keeps the choice', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await start(page).tap();
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await h.question(page).getByText('Verwerfen', { exact: true }).tap();
    await expect(h.training(page)).toHaveCount(0);
    await expect(h.homeName(page)).toHaveText('C');
  });

  test('Choice stays when the tab changes', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await h.openTab(page, 'screen-analytics');
    await h.openTab(page, 'screen-home');
    await expect(h.homeName(page)).toHaveText('C');
  });

  test('Choice ends with the day', async ({ page, context }) => {
    await h.setDate(page, '2026-04-15 21:00');
    await h.openWith(page, h.makeDb({ ...bNext, now: h.vienna('2026-04-15 21:00') }));
    await h.pickDay(page, 'C');
    // the same evening it still holds
    await h.setDate(page, '2026-04-15 23:50');
    await h.comeBack(page);
    await expect(h.homeName(page)).toHaveText('C');
    await h.setDate(page, '2026-04-16 07:00');
    await h.comeBack(page);
    await expect(h.homeName(page)).toHaveText('B');

    // also when the app stays open over midnight and never was in the background
    const open = await context.newPage();
    await open.clock.install({ time: h.vienna('2026-04-15 23:50') });
    await h.openWith(open, h.makeDb({ ...bNext, now: h.vienna('2026-04-15 23:50') }));
    await h.homeName(open).tap();
    await h.dayRow(open, 'C').tap();
    await expect(h.homeName(open)).toHaveText('C');
    await open.clock.fastForward('11:00');
    await expect(h.homeName(open)).toHaveText('B');
  });

  test('Choice ends when the app starts anew', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await h.reopen(page);
    await expect(h.homeName(page)).toHaveText('B');
  });
});

test.describe('A choice belongs to the active plan', () => {
  test('Deleting the chosen day ends the choice', async ({ page }) => {
    await h.openWith(page, h.makeDb(bNext));
    await h.pickDay(page, 'C');
    await h.openTab(page, 'screen-plan');
    await h.deleteDay(page, 'C');
    await h.openTab(page, 'screen-home');
    await expect(h.homeName(page)).toHaveText('B');
  });

  test('Another plan ends the choice', async ({ page }) => {
    await h.openWith(page, h.makeDb({ ...bNext, otherPlans: [{ id: 'p2', name: 'Q', days: ['K', 'L'] }] }));
    await h.pickDay(page, 'C');
    await h.openTab(page, 'screen-plan');
    for (const [plan, day] of [['Q', 'K'], ['P', 'B']]) {
      await h.openPlanList(page);
      await h.planRow(page, plan).tap();
      await expect(h.sheet(page)).toHaveCount(0);
      if (plan === 'P') await h.openTab(page, 'screen-home');
      else await expect(page.locator('#plan-name')).toHaveText('Q');
      if (plan === 'P') await expect(h.homeName(page)).toHaveText(day);
    }
  });
});

test.describe('The days have no tab of their own', () => {
  test('Tab bar has three tabs', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await expect(page.locator('#tabbar .tab')).toHaveText(['Start', 'Statistik', 'Plan']);
  });
});

test.describe('A day row shows the name and when the day was last trained', () => {
  test('Day rows say when the day was last trained', async ({ page }) => {
    await openDaysWith(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 6 }, { day: 'C', daysAgo: 2 }, { day: 'B', daysAgo: 1 }],
    }));
    await expect(h.dayRow(page, 'A')).toContainText('vor 6 Tagen');
    await expect(h.dayRow(page, 'B')).toContainText(/(?<!vor)gestern/);
    await expect(h.dayRow(page, 'C')).toContainText('vorgestern');
  });

  test('Day trained today says heute', async ({ page }) => {
    await openDaysWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 0 }] }));
    await expect(h.dayRow(page, 'A')).toContainText('heute');
    // the sheet stands open over midnight, with the app in the background
    await page.clock.setFixedTime(Date.now() + 24 * 60 * 60 * 1000);
    await h.comeBack(page);
    await expect(h.dayRow(page, 'A')).toContainText('gestern');
  });

  test('Day without a training says so', async ({ page }) => {
    await openDaysWith(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 1 }],
    }));
    await expect(h.dayRow(page, 'C')).toContainText('Noch kein Training');
  });

  test('Day row shows no volume, no trend and no duration', async ({ page }) => {
    // 3 sets of 14 with 69 kg are 2.898 kg
    await openDaysWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X'] }, 'B'],
      history: [
        { day: 'A', daysAgo: 8, sets: { X: [[60, 14], [60, 14], [60, 14]] }, minutes: 70 },
        { day: 'A', daysAgo: 1, sets: { X: [[69, 14], [69, 14], [69, 14]] }, minutes: 77 },
      ],
    }));
    // name and when, nothing else: no figure and no timeline
    expect((await h.dayRow(page, 'A').innerText()).replace(/\s+/g, ' ').trim()).toBe('A gestern');
    await expect(h.dayRow(page, 'A').locator('.cell')).toHaveCount(0);
  });
});

test.describe('The day to train next is marked', () => {
  test('The day Start shows is marked Empfohlen', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 2 }] }));
    await expect(h.homeName(page)).toHaveText('B');
    await h.openDays(page);
    await expect(h.dayRow(page, 'B')).toContainText('Empfohlen');
    await expect(h.dayRow(page, 'A')).not.toContainText('Empfohlen');
    await expect(h.dayRow(page, 'C')).not.toContainText('Empfohlen');
  });
});
