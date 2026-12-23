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
    await h.openDays(page);
    const rows = h.sheet(page).locator('.rows .r');
    await expect(rows).toHaveCount(3);
    for (const [i, name] of ['A', 'B', 'C'].entries()) {
      await expect(rows.nth(i)).toContainText(name);
      expect(await h.railColour(rows.nth(i))).toBe(await h.poolColour(page, i + 1));
    }
  });

  test('Sheet without a day carries no rail', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await page.locator('#plan-add-day', { hasText: /^Tag$/ }).tap();
    await expect(h.sheet(page)).toContainText('Neuer Tag');
    expect(await h.railColour(h.sheet(page))).toBeNull();
  });

  test('Open day carries one rail, its exercises none', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: ['Q', { name: 'A', exercises: ['X', 'Y'] }] }));
    const card = h.dayCard(page, 'A');
    expect(await h.railColour(card)).toBe(await h.poolColour(page, 2));
    await expect(card.locator('.dr:visible')).toHaveCount(1);
    await expect(h.exRows(page, 'A')).toHaveCount(2);
    for (const name of ['X', 'Y']) expect(await h.railColour(h.exRow(page, 'A', name))).toBeNull();
  });

  test('Sheet of a day carries the rail of that day', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: ['Q', { name: 'A', exercises: ['X'] }] }));
    await h.editExercise(page, 'A', 'X');
    expect(await h.railColour(h.sheet(page))).toBe(await h.poolColour(page, 2));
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

  test('Main action of a sheet takes the colour of its day', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: ['Q', { name: 'A', exercises: ['X'] }] }));
    await h.editExercise(page, 'A', 'X');
    expect(await h.fillColour(h.action(page, 'Speichern'))).toBe(await h.poolColour(page, 2));
    // it is the one filled action of the sheet
    expect(await Promise.all((await h.filledActions(h.sheet(page))).map(el => el.innerText()))).toEqual(['Speichern']);
  });

  test('No screen shows two filled actions', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: ['A', 'B', 'C'],
      history: [
        { day: 'A', daysAgo: 17 }, { day: 'B', daysAgo: 16 }, { day: 'C', daysAgo: 15 },
        { day: 'A', daysAgo: 10 }, { day: 'B', daysAgo: 9 }, { day: 'C', daysAgo: 8 },
        { day: 'A', daysAgo: 3 }, { day: 'B', daysAgo: 2 }, { day: 'C', daysAgo: 1 },
      ],
    }));
    // The words of the filled actions on what the user sees: the open screen and the tab bar.
    const filled = async scope => {
      const els = [...await h.filledActions(scope), ...await h.filledActions(page.locator('#tabbar'))];
      return Promise.all(els.map(el => el.innerText()));
    };
    const seen = {};
    const look = async (name, scope = h.screen(page)) => { seen[name] = await filled(scope); };
    const openStat = async (card, id) => {
      await h.openTab(page, 'screen-analytics');
      await page.locator('#screen-analytics .card').filter({ hasText: card }).locator('.ch').tap();
      await expect(page.locator(`#${id}`)).toHaveClass(/active/);
    };

    await look('Start');
    await h.openDays(page);
    await look('Tag wählen', h.sheet(page));
    await h.closeSheet(page);
    await expect(h.homeName(page)).toHaveText('A');
    await page.locator('#screen-home').getByText('Training starten', { exact: true }).tap();
    await expect(h.training(page)).toBeVisible();
    await look('training of A', h.training(page));
    await h.finishTraining(page);
    await look('finish screen');
    // the finish screen has no tab bar, the way on leads over Start
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await h.openTab(page, 'screen-analytics');
    await look('Statistik');
    await openStat('Progression', 'screen-prog');
    await look('Progression');
    await openStat('PRs', 'screen-prs');
    await look('PRs');
    await openStat('Konsistenz', 'screen-kons');
    await look('Konsistenz');
    await h.openTab(page, 'screen-plan');
    await look('Plan');

    expect(Object.keys(seen)).toHaveLength(9);
    for (const [name, words] of Object.entries(seen)) expect(words.length, `${name}: ${words.join(', ')}`).toBeLessThanOrEqual(1);
    // the walk really saw the fills there are
    expect(seen['Start']).toEqual(['Training starten']);
    expect(seen['finish screen']).toEqual(['Zurück zum Start']);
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

  test('Superset is bracketed in the Plan tab', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', { ss: ['Y', 'Z'] }] }] }));
    const [x, y, z] = await Promise.all(['X', 'Y', 'Z'].map(name => h.bracketOf(h.exRow(page, 'A', name))));
    expect(x).toBeNull();
    expect(y).not.toBeNull();
    // joined: one line runs past both rows
    expect(z).toEqual(y);
    const [yBox, zBox] = [await h.exRow(page, 'A', 'Y').boundingBox(), await h.exRow(page, 'A', 'Z').boundingBox()];
    expect(y.top).toBeLessThan(yBox.y + yBox.height / 2);
    expect(y.bottom).toBeGreaterThan(zBox.y + zBox.height / 2);
  });
});

// A training of A with a first exercise X: two logged sets, one that is not.
// A stands on the second place, so its colour is not the one of the old accent token.
const trainingOfA = { days: ['B', { name: 'A', exercises: ['X', 'Y'] }], history: [{ day: 'B', daysAgo: 2 }], pausedDay: 'A' };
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
    // the same pause in the header: neutral area, neutral text
    const display = h.training(page).locator('.hdr .rest-chip');
    await expect(display).toBeVisible();
    expect(await h.isFilled(display)).toBe(false);
    for (const colour of [...await h.paint(display), await h.textColour(display)]) expect(h.isNeutral(colour)).toBe(true);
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

  test('Deleting is a red word', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.editDay(page, 'A');
    const word = h.sheet(page).getByText('Tag löschen', { exact: true });
    await expect(word).toBeVisible();
    expect(h.isRed(await h.textColour(word))).toBe(true);
    expect(await h.isFilled(word)).toBe(false);
  });

  test('Dissolving a superset is not red', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: [{ ss: ['X', 'Y'] }] }] }));
    await h.editSuperset(page, 'A');
    const dissolve = h.action(page, 'Auflösen');
    await expect(dissolve).toBeVisible();
    expect(h.isRed(await h.textColour(dissolve))).toBe(false);
    expect(h.isNeutral(await h.textColour(dissolve))).toBe(true);
    expect(await h.isFilled(dissolve)).toBe(false);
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

  test('Controls for adding are not dashed', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: ['A', 'B'] }));
    const addExercise = h.dayCard(page, 'A').locator('.pday-foot').getByText('Übung', { exact: true });
    const addDay = page.locator('#screen-plan').getByText('Tag', { exact: true });
    for (const word of [addExercise, addDay]) {
      await expect(word).toBeVisible();
      // the word, and the row around it
      expect(await h.isDashed(word)).toBe(false);
      expect(await h.isDashed(word.locator('xpath=..'))).toBe(false);
    }
  });
});

// The active plan "P" and a second plan "Q".
const twoPlans = { days: ['A', 'B', 'C'], otherPlans: [{ id: 'p2', name: 'Q', days: ['X', 'Y'] }] };

test.describe('Adding is a row with a plus and a word', () => {
  test('Plan list adds a plan through a row', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb(twoPlans));
    await h.openPlanList(page);
    const last = h.sheet(page).locator('.rows > *').last();
    await expect(last).toHaveText('Plan');
    await expect(last.locator('svg')).toBeVisible();
    expect(await h.isFilled(last)).toBe(false);
    // it is a row of the list: as wide as the rows of the plans
    expect((await last.boundingBox()).width).toBe((await h.planRow(page, 'P').boundingBox()).width);
  });

  test('Plan tab adds exercises and days through rows', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    const addExercise = h.dayCard(page, 'A').locator('.pday-b button');
    await expect(addExercise).toHaveCount(1);
    await expect(addExercise).toHaveText('Übung');
    await expect(addExercise.locator('svg')).toBeVisible();
    expect(await h.isFilled(addExercise)).toBe(false);
    // it ends the exercises: below the last one, as wide as a row
    const lastEx = await h.exRows(page, 'A').last().boundingBox();
    const exBox = await addExercise.boundingBox();
    expect(exBox.y).toBeGreaterThanOrEqual(lastEx.y + lastEx.height - 1);
    expect(exBox.width).toBe(lastEx.width);

    const addDay = page.locator('#seg > #plan-add-day');
    await expect(addDay).toHaveCount(1);
    await expect(addDay).toHaveText('Tag');
    await expect(addDay.locator('svg')).toBeVisible();
    expect(await h.isFilled(addDay)).toBe(false);
    const lastDay = await h.segment(page, 'C').boundingBox();
    expect((await addDay.boundingBox()).x).toBeGreaterThanOrEqual(lastDay.x + lastDay.width - 1);
  });
});

test.describe('The app asks only where something is lost', () => {
  test('Deleting a plan asks with two equal answers', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb(twoPlans));
    await h.openPlanList(page);
    await h.planRow(page, 'Q').getByLabel('Plan bearbeiten').tap();
    await h.sheet(page).getByText('Plan löschen', { exact: true }).tap();
    const answers = h.question(page).locator('button');
    await expect(answers).toHaveCount(2);
    const [keep, del] = [answers.nth(0), answers.nth(1)];
    await expect(del).toHaveText('Löschen');
    // the question opens with a short scale: measure once it stands
    await h.settled(h.question(page));
    const [a, b] = [await keep.boundingBox(), await del.boundingBox()];
    expect(Math.abs(a.width - b.width)).toBeLessThanOrEqual(1);
    expect(a.height).toBe(b.height);
    expect(await h.isFilled(keep)).toBe(false);
    expect(await h.isFilled(del)).toBe(false);
    expect((await h.paint(keep))[0]).toBe((await h.paint(del))[0]);
    expect(h.isRed(await h.textColour(del))).toBe(true);
    expect(h.isRed(await h.textColour(keep))).toBe(false);
  });

  test('Removing an exercise does not ask', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X', 'Y'] }] }));
    await h.editExercise(page, 'A', 'X');
    await h.action(page, 'Entfernen').tap();
    await expect(h.question(page)).toHaveCount(0);
    expect(await h.exNames(page, 'A')).toEqual(['Y']);
    await expect(h.message(page).getByText('Rückgängig', { exact: true })).toBeVisible();
  });
});

test.describe('A sheet opened from a sheet leads back', () => {
  test('Neuer Plan leads back to the plan list', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb(twoPlans));
    await h.openPlanList(page);
    await h.sheet(page).locator('.rows > *').last().tap();
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Neuer Plan');
    await h.sheet(page).locator('.sheet-t').getByLabel('Zurück').tap();
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Pläne');
    await expect(h.planRow(page, 'P')).toBeVisible();
    await expect(h.planRow(page, 'Q')).toBeVisible();
  });

  test('Neue Übung leads back to the list of exercises', async ({ page }) => {
    await h.openPlanDay(page, h.makeDb({ days: [{ name: 'A', exercises: ['X'] }], exercises: { Y: {} } }));
    await h.openAddExercise(page, 'A');
    await h.openNewExercise(page);
    await h.sheet(page).locator('.sheet-t').getByLabel('Zurück').tap();
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Übung hinzufügen');
    await expect(h.pickRows(page).filter({ hasText: 'Y' })).toBeVisible();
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

  test('Messages carry no check mark', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await h.openBacklog(page, h.LAST_SATURDAY);
    await h.sheet(page).getByText('Aktive Erholung', { exact: true }).tap();
    await expect(h.message(page)).toContainText('Aktive Erholung nachgetragen');
    const text = await h.message(page).innerText();
    expect(text.replace(/\s+/g, ' ').trim()).toBe('Aktive Erholung nachgetragen Rückgängig');
    expect(text).not.toMatch(/[✓✔☑✅]|\p{Extended_Pictographic}/u);
    await expect(h.message(page).locator('svg, img')).toHaveCount(0);
  });

  test('Message after the backup reminder carries no dot and no arrow', async ({ page }) => {
    // A first training on 1 March, no backup: on 15 April a backup is due.
    const now = h.vienna('2026-04-15 18:00');
    await h.setDate(page, '2026-04-15 18:00');
    await h.openWith(page, h.makeDb({
      days: ['A', 'B', 'C'], now, lastBackupAt: null,
      history: [{ day: 'A', at: h.vienna('2026-03-01 20:00') }],
    }));
    // the reminder stands for its 3 seconds and goes
    await expect(h.reminder(page)).toBeVisible();
    await expect(h.reminder(page)).toHaveCount(0, { timeout: 6000 });

    await page.locator('#screen-home').getByText('Aktive Erholung', { exact: true }).tap();
    await expect(h.message(page)).toContainText('Aktive Erholung geloggt');
    const text = await h.message(page).innerText();
    expect(text.replace(/\s+/g, ' ').trim()).toBe('Aktive Erholung geloggt Rückgängig');
    // no dot: nothing is painted before the text
    expect(await h.message(page).evaluate(el => getComputedStyle(el, '::before').content)).toBe('none');
    // no arrow
    await expect(h.message(page).locator('svg, img')).toHaveCount(0);
  });
});

test.describe('A name that opens a choice carries an arrow down', () => {
  test('Names that open a choice carry an arrow down', async ({ page }) => {
    await h.openWith(page, h.makeDb({ days: ['A', 'B', 'C'], history: [{ day: 'A', daysAgo: 1 }] }));
    const down = 'M6 9.5l6 6 6-6';
    await expect(h.homeName(page)).toHaveText('B');
    await expect(h.homeName(page).locator('svg')).toBeVisible();
    await expect(h.homeName(page).locator('svg path')).toHaveAttribute('d', down);
    await h.openTab(page, 'screen-plan');
    const plan = page.locator('#screen-plan .plan-sw');
    await expect(plan).toHaveText('P');
    await expect(plan.locator('svg')).toBeVisible();
    await expect(plan.locator('svg path')).toHaveAttribute('d', down);
  });
});

test.describe('Active states are neutral', () => {
  test('Active day segment is neutral', async ({page}) => {
    await h.openPlanDay(page, h.makeDb({days:['A','B','C']}), 'B');
    await expectNeutralMark(page,h.segment(page,'B'));
  });

  test('Selected tab is neutral', async ({ page }) => {
    await h.seed(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await page.goto('/');
    await h.openTab(page, 'screen-analytics');
    const tab = page.locator('#tabbar .tab', { hasText: 'Statistik' });
    await expectNeutralMark(page, tab);
    // the other tabs carry no mark
    for (const name of ['Start', 'Plan']) {
      // poll: the tab that was selected before fades out for a moment
      const other = page.locator('#tabbar .tab', { hasText: name });
      await expect.poll(async () => (await h.paint(other))[0]).toBe('rgba(0, 0, 0, 0)');
    }
  });

  test('Active plan is marked neutral', async ({ page }) => {
    await h.openPlanWith(page, h.makeDb(twoPlans));
    await h.openPlanList(page);
    await expect(h.planRow(page, 'P')).toContainText('Aktiv');
    await expectNeutralMark(page, h.planRow(page, 'P').locator('.mark'));
    // the plan that is not active carries no mark
    expect((await h.paint(h.planRow(page, 'Q').locator('.mark')))[0]).toBe('rgba(0, 0, 0, 0)');
  });

  test('Active filter is neutral', async ({ page }) => {
    await h.openWith(page, h.makeDb({
      days: [{ name: 'A', exercises: ['X', 'Y'] }, 'B'],
      history: [
        { day: 'A', daysAgo: 30, sets: { X: [[50, 10]], Y: [[50, 10]] } },
        { day: 'A', daysAgo: 2, sets: { X: [[52.5, 10]], Y: [[50, 10]] } },
      ],
    }));
    await h.openTab(page, 'screen-analytics');
    await page.locator('#screen-analytics .card').filter({ hasText: 'Progression' }).locator('.ch').tap();
    await expect(page.locator('#screen-prog')).toHaveClass(/active/);
    const filter = word => page.locator('#prog-body button', { hasText: new RegExp(`^${word} \\d+$`) });
    await expectNeutralMark(page, filter('Alle'));
    await filter('Plus').tap();
    await expectNeutralMark(page, filter('Plus'));
    // the one before is no longer marked, and the list shows what rose
    expect((await h.paint(filter('Alle')))[0]).not.toBe((await h.paint(filter('Plus')))[0]);
    await expect(page.locator('#prog-body .r .r-n')).toHaveText([/^X/]);
  });
});
