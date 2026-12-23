// @ts-check
const { test, expect } = require('@playwright/test');
const h = require('./helpers');

// The scenarios name days of a year, not days ago: the tests set the date the
// phone shows. The year is 2026, the time zone Europe/Vienna (config).
const at = h.vienna;

const home = page => page.locator('#screen-home');
const body = page => page.locator('body');

/**
 * Data for a scenario. `first` is the first training, of day A. `backup` and
 * `reminder` are the last tap on "Backup sichern" and the last reminder that
 * counted as shown, null for never. `cycle` adds trainings of B and C after
 * the first one, so that day A is next again and has values from last time.
 * @param {{first?: string, backup?: string | null, reminder?: string | null, cycle?: boolean} & Record<string, any>} [opts]
 */
function data({ first = '2026-03-01 20:00', backup = null, reminder = null, cycle = false, ...rest } = {}) {
  const day = 24 * 60 * 60 * 1000;
  return h.makeDb({
    days: ['A', 'B', 'C'],
    history: [
      { day: 'A', at: at(first) },
      ...(cycle ? [{ day: 'B', at: at(first) + 2 * day }, { day: 'C', at: at(first) + 4 * day }] : []),
    ],
    lastBackupAt: backup && at(backup),
    lastBackupReminderAt: reminder && at(reminder),
    ...rest,
  });
}

// "A backup is due": a first training on 1 March, no backup, no reminder, and
// the phone shows 15 April.
const DUE = '2026-04-15 18:00';

/** Opens the app on a date. @param {import('@playwright/test').Page} page @param {string} date @param {object} db */
async function openOn(page, date, db) {
  await h.setDate(page, date);
  await h.openWith(page, db);
}

/** Opens the app while a backup is due and waits for the reminder. @param {import('@playwright/test').Page} page @param {object} [opts] */
async function openDue(page, opts) {
  await openOn(page, DUE, data({ now: at(DUE), ...opts }));
  await expect(h.reminder(page)).toBeVisible();
}

/** The dot before the text of the message, as the browser paints it. @param {import('@playwright/test').Locator} msg */
function dotOf(msg) {
  return msg.evaluate(el => {
    const cs = getComputedStyle(el, '::before');
    const shown = cs.content !== 'none' && parseFloat(cs.width) > 0 && parseFloat(cs.height) > 0
      && cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
    return shown ? { width: parseFloat(cs.width) + parseFloat(cs.marginRight) } : null;
  });
}

test.describe('A backup is due 30 calendar days after the first training', () => {
  test('Reminder shows 30 days after the first training', async ({ page }) => {
    await openOn(page, '2026-03-31 07:00', data({ first: '2026-03-01 20:00' }));
    await expect(h.reminder(page)).toBeVisible();
  });

  test('No reminder on day 29', async ({ page }) => {
    await openOn(page, '2026-03-30 23:00', data({ first: '2026-03-01 06:00' }));
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('No training means no reminder', async ({ page }) => {
    const db = h.makeDb({
      days: ['A', 'B', 'C'], history: [{ rest: true, at: at('2026-03-01 12:00') }],
      lastBackupAt: null, lastBackupReminderAt: null,
    });
    await openOn(page, '2026-04-15 12:00', db);
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });
});

test.describe('A backup starts the 30 days anew', () => {
  test('No reminder 30 days after the first training when a backup was made', async ({ page }) => {
    await openOn(page, '2026-03-20 18:00', data());
    await h.saveBackup(page);
    await h.setDate(page, '2026-03-31 07:00');
    await h.reopen(page);
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('Reminder shows 30 days after the backup', async ({ page }) => {
    await openOn(page, '2026-03-20 18:00', data());
    await h.saveBackup(page);
    await h.setDate(page, '2026-04-19 07:00');
    await h.reopen(page);
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Backup after a reminder counts from the backup', async ({ page }) => {
    // Without the backup of 5 April the reminder of 31 March would bring the
    // next one on 30 April.
    await openOn(page, '2026-04-05 18:00', data({ reminder: '2026-03-31 07:00' }));
    await h.saveBackup(page);
    await h.setDate(page, '2026-04-30 07:00');
    await h.reopen(page);
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('Backup laden does not start the 30 days anew', async ({ page }) => {
    await openOn(page, '2026-03-20 18:00', data());
    const file = await h.saveBackup(page);
    await h.setDate(page, '2026-04-10 18:00');
    await h.reopen(page);
    await h.loadBackup(page, file);
    await h.expectNoReminder(page);
    // 30 days after the backup of 20 March. Counted from the loading on
    // 10 April, nothing would be due yet.
    await h.setDate(page, '2026-04-19 07:00');
    await h.reopen(page);
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Backup file from before this change carries no dates', async ({ page }) => {
    const old = data({ version: 4, first: '2026-03-01 20:00' });
    // The data on the phone is not due by itself: backed up the day before.
    await openOn(page, '2026-04-10 18:00', data({ first: '2026-04-01 10:00', backup: '2026-04-09 10:00' }));
    await h.expectNoReminder(page);
    await h.loadBackup(page, { name: 'tvrd_backup_2026-03-05.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old)) });
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.reminder(page)).toBeVisible();
  });
});

test.describe('Data from before this change counts from its first training', () => {
  test('Old data with a first training long ago gets the reminder at once', async ({ page }) => {
    await openOn(page, '2026-06-01 07:00', data({ version: 4, first: '2026-03-01 20:00' }));
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Old data with a recent first training waits its 30 days', async ({ page }) => {
    await openOn(page, '2026-06-01 07:00', data({ version: 4, first: '2026-05-20 20:00' }));
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('Old data keeps its trainings', async ({ page }) => {
    const old = h.makeDb({
      version: 4, days: ['A', 'B', 'C'],
      history: [{ day: 'A', daysAgo: 1 }, { day: 'A', daysAgo: 3 }, { day: 'A', daysAgo: 5 }],
    });
    await h.openWith(page, old);
    // The data is in the new shape, and trainings, plans and exercises are as they were.
    const now = await page.evaluate(() => JSON.parse(localStorage.getItem('tvrd_db') || '{}'));
    expect(now.version).toBe(5);
    expect(now.history).toEqual(old.history);
    expect(now.plans).toEqual(old.plans);
    expect(now.exercises).toEqual(old.exercises);
    // The copy from before the migration is kept.
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tvrd_db_pre_v5') || '{}').version)).toBe(4);

    await h.openKonsistenz(page);
    const colourA = await h.dayColour(page, 'A');
    let trainingsOfA = 0;
    for (const cell of await page.locator('#kons-body .krow:not(.head) > i').all()) {
      if (await h.cellColour(cell) === colourA) trainingsOfA++;
    }
    expect(trainingsOfA).toBe(3);
  });
});

test.describe('The reminder shows only on Start', () => {
  test('Reminder shows when the app comes back from the background', async ({ page }) => {
    await openOn(page, '2026-03-30 22:00', data({ first: '2026-03-01 20:00' }));
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
    await h.setDate(page, '2026-03-31 07:00');
    await h.comeBack(page);
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.reminder(page)).toBeVisible();
  });

  test('No reminder over an open training', async ({ page }) => {
    await openOn(page, DUE, data({ now: at(DUE), openDay: 'A' }));
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page).locator('#workout-title')).toHaveText('A');
    await h.expectNoReminder(page);
  });

  test('Reminder shows after the training is finished', async ({ page }) => {
    await openOn(page, DUE, data({ now: at(DUE), openDay: 'A' }));
    await expect(h.training(page)).toBeVisible();
    await h.finishTraining(page);
    await h.expectNoReminder(page);
    await page.getByText('Zurück zum Start', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.reminder(page)).toBeVisible();
  });

  test('No reminder while a training is paused', async ({ page }) => {
    await openOn(page, DUE, data({ now: at(DUE), pausedDay: 'A' }));
    await expect(home(page)).toHaveClass(/active/);
    await expect(home(page).getByText('Training pausiert', { exact: true })).toBeVisible();
    await h.expectNoReminder(page);
  });

  test('Reminder shows after the training is discarded', async ({ page }) => {
    await openOn(page, DUE, data({ now: at(DUE), openDay: 'A' }));
    await expect(h.loggedSets(page)).toHaveCount(2);
    await h.training(page).getByText('Verwerfen', { exact: true }).tap();
    await expect(h.question(page)).toContainText('Training verwerfen?');
    await h.question(page).getByText('Verwerfen', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    // The app first says "Training verworfen". The reminder comes after it.
    await expect(h.reminder(page)).toBeVisible();
  });

  test('No reminder on another tab', async ({ page }) => {
    // Nothing is due yet on 30 March, so the user reaches Statistik without a reminder.
    await openOn(page, '2026-03-30 22:00', data({ first: '2026-03-01 20:00' }));
    await h.openTab(page, 'screen-analytics');
    await h.setDate(page, '2026-03-31 07:00');
    await h.comeBack(page);
    await expect(page.locator('#screen-analytics')).toHaveClass(/active/);
    await h.expectNoReminder(page);
    // It is due: Start would show it.
    await h.openTab(page, 'screen-home');
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Reminder shows when the user comes to Start from another tab', async ({ page }) => {
    await openOn(page, '2026-03-30 22:00', data({ first: '2026-03-01 20:00' }));
    await h.openTab(page, 'screen-analytics');
    await h.setDate(page, '2026-03-31 07:00');
    await page.locator('#tabbar .tab', { hasText: 'Start' }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.reminder(page)).toBeVisible();
  });
});

test.describe('The reminder stays 3 seconds and blocks nothing', () => {
  test('Reminder goes away after 3 seconds', async ({ page }) => {
    // Measured in the page, from the moment the reminder appears to the
    // moment it goes: a reading from outside would add the time it takes to look.
    await page.addInitScript(() => {
      const w = /** @type {any} */ (window);
      w.__reminder = {};
      document.addEventListener('DOMContentLoaded', () => {
        const el = document.getElementById('toast');
        if (!el) return;
        new MutationObserver(() => {
          const shows = el.classList.contains('on') && el.classList.contains('remind');
          if (shows && w.__reminder.on === undefined) w.__reminder.on = performance.now();
          if (!shows && w.__reminder.on !== undefined && w.__reminder.off === undefined) w.__reminder.off = performance.now();
        }).observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    });
    await openDue(page);
    await page.waitForFunction('window.__reminder.off !== undefined');
    const stood = await page.evaluate('window.__reminder.off - window.__reminder.on');
    expect(stood).toBeGreaterThan(2900);
    expect(stood).toBeLessThan(3400);
    await h.expectNoReminder(page);
    await expect(home(page)).toHaveClass(/active/);
  });

  test('Training starten works while the reminder shows', async ({ page }) => {
    await openDue(page, { cycle: true });
    await expect(home(page).locator('.h-name')).toHaveText('A');
    // A short timeout: a button the reminder covered would only react once it has gone.
    await home(page).getByText('Training starten', { exact: true }).tap({ timeout: 1500 });
    await expect(h.training(page)).toBeVisible();
    await expect(h.training(page).locator('#workout-title')).toHaveText('A');
    await h.expectNoReminder(page);
    await h.expectNoMessage(page);
  });

  test('Reminder goes away when the user changes the tab', async ({ page }) => {
    await openDue(page);
    await page.locator('#tabbar .tab', { hasText: 'Statistik' }).tap({ timeout: 1500 });
    await expect(page.locator('#screen-analytics')).toHaveClass(/active/);
    await h.expectNoReminder(page);
    await h.expectNoMessage(page);
  });

  test('Reminder goes away when the days open', async ({ page }) => {
    await openDue(page);
    await h.homeName(page).tap({ timeout: 1500 });
    await expect(h.sheet(page).locator('.sheet-t')).toHaveText('Tag wählen');
    await h.expectNoReminder(page);
    await h.expectNoMessage(page);
    // nor does it come over them when the app comes back
    await h.comeBack(page);
    await h.expectNoReminder(page);
  });
});

test.describe('The reminder is a message with a dot and an arrow', () => {
  test('Reminder reads Backup fällig with a dot and an arrow', async ({ page }) => {
    await openDue(page);
    const msg = h.reminder(page);
    expect((await msg.innerText()).trim()).toBe('Backup fällig');
    // It is the message at its usual place: the one element every message uses.
    await expect(page.locator('#toast')).toHaveCount(1);
    const dot = await dotOf(msg);
    expect(dot).not.toBeNull();
    const where = await msg.evaluate(el => {
      const text = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
      const range = document.createRange();
      range.selectNodeContents(/** @type {Node} */ (text));
      const t = range.getBoundingClientRect();
      const arrow = el.querySelector('svg');
      const a = arrow ? arrow.getBoundingClientRect() : null;
      return {
        inner: el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft),
        textLeft: t.left, textRight: t.right,
        arrow: a && { left: a.left, width: a.width },
      };
    });
    // the dot has its room before the text
    expect(where.textLeft).toBeGreaterThanOrEqual(where.inner + /** @type {{width: number}} */ (dot).width - 0.5);
    // the arrow stands after the text
    expect(where.arrow).not.toBeNull();
    expect(where.arrow.width).toBeGreaterThan(0);
    expect(where.arrow.left).toBeGreaterThanOrEqual(where.textRight);
    await expect(msg.locator('button')).toHaveCount(0);
  });

  test('Arrow moves twice', async ({ page }) => {
    await openDue(page);
    const arrow = h.reminder(page).locator('svg');
    const moves = await arrow.evaluate(el => el.getAnimations().map(a => {
      const effect = /** @type {KeyframeEffect} */ (a.effect);
      return {
        times: effect.getComputedTiming().iterations,
        // how far to the right the arrow stands at each keyframe, in px
        x: effect.getKeyframes().map(k => new DOMMatrixReadOnly(String(k.transform)).m41),
      };
    }));
    expect(moves).toHaveLength(1);
    expect(moves[0].times).toBe(2);
    expect(moves[0].x[0]).toBe(0);
    expect(Math.max(...moves[0].x)).toBeGreaterThan(0);
    expect(moves[0].x[moves[0].x.length - 1]).toBe(0);
    // after the two moves it stands where it stood
    await arrow.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    expect(await arrow.evaluate(el => getComputedStyle(el).transform)).toBe('none');
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Arrow stands still with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDue(page);
    const msg = h.reminder(page);
    expect((await msg.innerText()).trim()).toBe('Backup fällig');
    expect(await dotOf(msg)).not.toBeNull();
    await expect(msg.locator('svg')).toBeVisible();
    expect(await msg.locator('svg').evaluate(el => el.getAnimations().length)).toBe(0);
  });
});

test.describe('A tap on the reminder leads to the backup', () => {
  test('Tap opens the Plan tab at the backup', async ({ page }) => {
    await openDue(page);
    await h.reminder(page).tap();
    await expect(page.locator('#screen-plan')).toHaveClass(/active/);
    await expect(page.locator('#tabbar .tab.on')).toHaveText('Plan');
    // "Erweitert" is unfolded: its text and both actions show.
    await expect(page.locator('#screen-plan').getByText('Import überschreibt alle vorhandenen Daten.')).toBeVisible();
    await expect(page.locator('#screen-plan').getByText('Backup laden', { exact: true })).toBeVisible();
    // "Backup sichern" is in view without scrolling: whole, and above the tabs.
    await expect(h.backupButton(page)).toBeInViewport({ ratio: 1 });
    const button = await h.backupButton(page).boundingBox();
    const tabs = await page.locator('#tabbar').boundingBox();
    expect(button.y + button.height).toBeLessThanOrEqual(tabs.y);
    await h.expectNoReminder(page);
    await h.expectNoMessage(page);
  });

  test('Tap saves nothing', async ({ page }) => {
    let saved = 0;
    page.on('download', () => { saved++; });
    await openDue(page);
    await h.reminder(page).tap();
    await expect(page.locator('#screen-plan')).toHaveClass(/active/);
    await expect(h.backupButton(page)).toBeVisible();
    // time enough for a file to arrive, if one were saved
    await page.waitForTimeout(500);
    expect(saved).toBe(0);
    await h.expectNoMessage(page);
    await expect(page.getByText('Backup exportiert')).toHaveCount(0);
    // and the app does not count a backup
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tvrd_db') || '{}').lastBackupAt)).toBeNull();
  });
});

test.describe('Once shown, the reminder comes again after 30 days', () => {
  test('Reminder does not show twice on the same day', async ({ page }) => {
    await openDue(page);
    // it stands for its 3 seconds and goes
    await expect(h.reminder(page)).toHaveCount(0, { timeout: 6000 });
    await h.openTab(page, 'screen-analytics');
    await h.openTab(page, 'screen-home');
    await h.expectNoReminder(page);
  });

  test('Tapped reminder counts as shown', async ({ page }) => {
    await openDue(page);
    await page.waitForTimeout(1000);
    await h.reminder(page).tap();
    await expect(page.locator('#screen-plan')).toHaveClass(/active/);
    await page.locator('#tabbar .tab', { hasText: 'Start' }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('Reminder that was cut short comes again', async ({ page }) => {
    await openDue(page, { cycle: true });
    await expect(home(page).locator('.h-name')).toHaveText('A');
    await home(page).getByText('Training starten', { exact: true }).tap({ timeout: 1500 });
    await expect(h.training(page)).toBeVisible();
    await h.finishTraining(page);
    await page.getByText('Zurück zum Start', { exact: true }).tap();
    await expect(home(page)).toHaveClass(/active/);
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Next reminder comes 30 days after the last one', async ({ page }) => {
    await openOn(page, '2026-04-30 07:00', data({ first: '2026-03-01 20:00', reminder: '2026-03-31 07:00' }));
    await expect(h.reminder(page)).toBeVisible();
  });

  test('Late reminder moves the next one', async ({ page }) => {
    await openOn(page, '2026-05-01 07:00', data({ first: '2026-03-01 20:00', reminder: '2026-04-20 07:00' }));
    await expect(home(page)).toHaveClass(/active/);
    await h.expectNoReminder(page);
  });

  test('Reminder cut short by the days comes again', async ({ page }) => {
    await openDue(page);
    await h.openDays(page);
    await h.closeSheet(page);
    await h.expectNoReminder(page);
    await h.openTab(page, 'screen-analytics');
    await h.openTab(page, 'screen-home');
    await expect(h.reminder(page)).toBeVisible();
  });
});

test.describe('The reminder does not replace another message', () => {
  test('Reminder waits until another message has gone', async ({ page }) => {
    await openDue(page, { days: [{ name: 'A', exercises: ['X', 'Y'] }, 'B', 'C'] });
    // To the Plan tab: the reminder is cut short and still due.
    await h.openTab(page, 'screen-plan');
    await h.openDay(page, 'A');
    await h.editExercise(page, 'A', 'X');
    await h.action(page, 'Entfernen').tap();
    await expect(h.message(page)).toContainText('Übung entfernt');
    await page.locator('#tabbar .tab', { hasText: 'Start' }).tap();
    await expect(home(page)).toHaveClass(/active/);
    // The message stays, with its way back, and it is not the reminder.
    expect(await h.message(page).count()).toBe(1);
    expect((await h.message(page).innerText()).replace(/\s+/g, ' ').trim()).toBe('Übung entfernt Rückgängig');
    await h.expectNoReminder(page);
    // Once it has gone, after its 5 seconds, the reminder shows.
    await expect(h.reminder(page)).toBeVisible({ timeout: 8000 });
  });
});
