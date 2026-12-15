// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

// "Last Saturday" of the scenarios: a past date in the week strip without an entry.
const SAT = h.LAST_SATURDAY;

const home = page => page.locator('#screen-home');
const dayRows = page => h.sheet(page).locator('.rows .r');
const rest = page => h.sheet(page).getByText('Aktive Erholung', { exact: true });
const undo = page => h.message(page).getByText('Rückgängig', { exact: true });

// One training outside the week strip, so that "Konsistenz" has something to show.
const abc = { days: ['A', 'B', 'C'], history: [{ day: 'B', daysAgo: 9 }] };
const paused = { days: ['A', 'B', 'C'], history: [{ day: 'B', daysAgo: 9 }], pausedDay: 'A' };

/** Opens "Tag nachtragen" for last Saturday and adds "Aktive Erholung". */
async function addRest(page, db = abc) {
  await h.openWith(page, h.makeDb(db));
  await h.openBacklog(page, SAT);
  await rest(page).tap();
  await expect(h.sheet(page)).toHaveCount(0);
}

test.describe('A past day is added in one step', () => {
  test('Sheet lists the training days and Aktive Erholung', async ({ page }) => {
    await h.openWith(page, h.makeDb(abc));
    expect(await h.stripCellEmpty(page, SAT)).toBe(true);
    await h.stripCell(page, SAT).tap();
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Tag nachtragen');
    await expect(h.sheet(page)).toContainText((await h.dateTexts(page, SAT)).long);
    await expect(dayRows(page)).toHaveText(['A', 'B', 'C']);
    for (const i of [0, 1, 2]) expect(await h.railColour(dayRows(page).nth(i))).toBe(await h.poolColour(page, i + 1));
    await expect(rest(page)).toBeVisible();
    // the sheet slides up: compare positions once it stands
    await h.settled(h.sheet(page));
    const [last, below] = [await dayRows(page).nth(2).boundingBox(), await rest(page).boundingBox()];
    expect(below.y).toBeGreaterThanOrEqual(last.y + last.height);
  });

  test('Tap on a day opens its training for that date', async ({ page }) => {
    await h.openWith(page, h.makeDb(abc));
    await h.openBacklog(page, SAT);
    await dayRows(page).filter({ hasText: 'B' }).tap();
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page).locator('.hdr')).toContainText('B');
    await expect(h.training(page).locator('.hdr')).toContainText((await h.dateTexts(page, SAT)).short);
  });

  test('Finished training fills the cell of its date', async ({ page }) => {
    await h.openWith(page, h.makeDb(abc));
    await h.openBacklog(page, SAT);
    await dayRows(page).filter({ hasText: 'B' }).tap();
    await expect(h.loggedSets(page)).toHaveCount(3);
    await h.finishTraining(page);
    await page.locator('#screen-finish').getByText('Zurück zum Start', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    expect(await h.cellColour(h.stripCell(page, SAT))).toBe(await h.dayColour(page, 'B'));
    await expect(home(page)).not.toContainText('Heute trainiert');
  });

  test('Aktive Erholung is added with one tap', async ({ page }) => {
    await h.openWith(page, h.makeDb(abc));
    await h.openBacklog(page, SAT);
    await rest(page).tap();
    await expect(h.sheet(page)).toHaveCount(0);
    expect(await h.stripCellEmpty(page, SAT)).toBe(false);
    expect(await h.cellColour(h.stripCell(page, SAT))).toBe(await h.restColour(page));
    await expect(h.message(page)).toContainText('Aktive Erholung nachgetragen');
  });
});

test.describe('A rest day added for a past date can be taken back', () => {
  test('Message offers Rückgängig', async ({ page }) => {
    await addRest(page);
    await expect(h.message(page)).toContainText('Aktive Erholung nachgetragen');
    await expect(undo(page)).toBeVisible();
  });

  test('Rückgängig empties the date again', async ({ page }) => {
    await addRest(page);
    await undo(page).tap();
    await expect(h.message(page)).toHaveCount(0);
    expect(await h.stripCellEmpty(page, SAT)).toBe(true);
    await h.openKonsistenz(page);
    // no entry: the cell looks like the one of today, which is empty as well
    expect(await h.cellColour(h.konsCell(page, SAT))).toBe(await h.cellColour(h.konsCell(page, 0)));
    expect(await h.konsRestColour(page)).toBeNull();
    // and it is gone for good: the app shows the same after it is opened again
    await page.reload();
    expect(await h.stripCellEmpty(page, SAT)).toBe(true);
  });

  test('Rest day stays after the message is gone', async ({ page }) => {
    await addRest(page);
    await expect(h.message(page)).toHaveCount(0, { timeout: 8000 });
    await h.openKonsistenz(page);
    const colour = await h.konsRestColour(page);
    expect(colour).not.toBeNull();
    expect(await h.cellColour(h.konsCell(page, SAT))).toBe(colour);
    expect(await h.cellColour(h.konsCell(page, 0))).not.toBe(colour);
  });
});

test.describe('Adding a past day while a training is paused', () => {
  test('No second training while one is paused', async ({ page }) => {
    await h.openWith(page, h.makeDb(paused));
    await expect(h.pausedBar(page)).toBeVisible();
    await h.openBacklog(page, SAT);
    await dayRows(page).filter({ hasText: 'B' }).tap();
    await expect(h.message(page)).toHaveText('Erst das pausierte Training beenden');
    await expect(h.training(page)).toHaveCount(0);
    expect(await h.stripCellEmpty(page, SAT)).toBe(true);
    await h.resumeTraining(page);
    await expect(h.training(page).locator('.hdr')).toContainText('A');
    await expect(h.loggedSets(page)).toHaveCount(2);
  });

  test('Aktive Erholung can be added while a training is paused', async ({ page }) => {
    await addRest(page, paused);
    expect(await h.cellColour(h.stripCell(page, SAT))).toBe(await h.restColour(page));
    await h.resumeTraining(page);
    await expect(h.training(page).locator('.hdr')).toContainText('A');
    await expect(h.loggedSets(page)).toHaveCount(2);
  });
});
