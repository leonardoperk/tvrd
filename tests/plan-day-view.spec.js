const { test, expect } = require('@playwright/test');
const h = require('./helpers');
const history = [{day:'A', daysAgo:1}];
const plan = (page, opts = {}) => h.openPlanWith(page, h.makeDb({days:['A','B','C'], ...opts}));

async function active(page, name) {
  await expect(page.locator('#plan-days .pday-n')).toHaveText([name]);
  await expect(h.segment(page, name)).toHaveAttribute('aria-current','true');
}

async function swipe(page, direction) {
  const box = await page.locator('.pday-h').boundingBox();
  const finger = await h.finger(page);
  await finger.down(180, box.y + 30);
  await finger.moveTo(180 + 120 * direction, box.y + 30);
  await finger.up();
}

async function select(page) {
  await plan(page, {days:[{name:'A', exercises:['X','Y']}, 'B','C']});
  await h.holdGrip(page,'A','X');
}

test.describe('Plan tab shows one training day at a time as a table', () => {
  test('Plan tab shows one day as a table with segment bar', async ({ page }) => {
    await plan(page, { days: [{ name: 'A', exercises: ['X', { ss: ['Y', 'Z'] }] }, 'B', 'C'], exercises: { X: { reps: '8-10', rest: 120 } } });
    await active(page, 'A');
    await expect(page.locator('.seg-i')).toHaveText(['1','2','3','Tag']);
    await expect(page.locator('.pday-m')).toContainText('Tag 1 von 3');
    await expect(page.locator('.pb-cols .pb-c')).toHaveText(['Sets','Wdh','Pause']);
    await expect(h.exRow(page,'A','X').locator('.pb-c')).toHaveText(['3','8-10',/120\s*s/]);
    await expect(page.locator('.ss-box-h .eb svg')).toBeVisible();
    await expect(page.locator('.ss-box-h .pb-c')).toHaveText(['3','',/60\s*s/]);
  });

  test('Day without exercises hides column headers', async ({ page }) => {
    await plan(page, { days: ['A', { name:'B', exercises:[] }, 'C'] });
    await h.openDay(page,'B');
    await expect(page.locator('.pday-m')).toContainText('Noch keine Übungen');
    await expect(page.locator('.pb-cols')).toHaveCount(0);
    await expect(page.locator('.pday-foot')).toHaveText('Übung');
  });

  test('Empty plan shows Tag control in the segment bar', async ({ page }) => {
    await plan(page,{days:[]});
    await expect(page.locator('#seg #plan-add-day')).toBeVisible();
    await expect(page.locator('#plan-body .empty-note')).toHaveText('Noch keine Trainingstage.');
    await expect(page.locator('.pday')).toHaveCount(0);
  });
});

test.describe('Switching days via segment tap or card swipe', () => {
  test('Tap on a segment opens that day', async ({ page }) => {
    await plan(page);
    await h.segment(page,'C').tap();
    await active(page,'C');
  });

  test('Swipe left opens the next day', async ({ page }) => {
    await plan(page);
    await swipe(page,-1);
    await active(page,'B');
  });

  test('Swipe right opens the previous day', async ({ page }) => {
    await plan(page);
    await h.openDay(page,'B');
    await swipe(page,1);
    await active(page,'A');
  });

  test('Swipe past the first or last day does not wrap around', async ({ page }) => {
    await plan(page);
    await swipe(page,1);
    await active(page,'A');
    await h.openDay(page,'C');
    await swipe(page,-1);
    await active(page,'C');
  });
});

test.describe('Initial and remembered open day', () => {
  test('App start opens the suggested day in the Plan tab', async ({ page }) => {
    await plan(page,{history});
    await active(page,'B');
  });

  test('Paused training opens its day in the Plan tab', async ({ page }) => {
    await plan(page,{history, pausedDay:'C'});
    await active(page,'C');
    await expect(page.locator('.pday-m')).toHaveText('Im laufenden Training, danach wieder bearbeitbar');
  });

  test('Last open day is remembered across tab switches', async ({ page }) => {
    await plan(page);
    await h.openDay(page,'C');
    await h.openTab(page,'screen-analytics');
    await h.openTab(page,'screen-plan');
    await active(page,'C');
  });

  test('Deleting the open day opens the day that takes its place', async ({ page }) => {
    await plan(page);
    await h.deleteDay(page,'B');
    await active(page,'C');
    await expect(page.locator('.seg-i[data-k]')).toHaveText(['1','2']);
    await h.deleteDay(page,'C');
    await active(page,'A');
  });
});

test.describe('Superset selection stays usable and ends on day change', () => {
  test('Selection actions scroll into view on a long day', async ({ page }) => {
    await plan(page,{days:[{name:'A', exercises:['X','B','C','D',{ss:['Y','Z']}]}]});
    await h.holdGrip(page,'A','X');
    const buttons = page.locator('.sel-actions button');
    await expect(buttons).toHaveText(['Abbrechen', 'Superset erstellen']);
    for (const button of await buttons.all()) {
      await expect(button).toBeInViewport({ratio:1});
      const box = await button.boundingBox();
      const fade = await page.locator('#screen-plan .fade').boundingBox();
      expect(box.y + box.height).toBeLessThan(fade.y);
    }
  });

  test('Swiping the card does not switch the day during selection', async ({ page }) => {
    await select(page);
    await swipe(page,-1);
    await active(page,'A');
    await expect(page.locator('.picked')).toHaveCount(1);
  });

  test('Tapping another segment ends selection and opens that day', async ({ page }) => {
    await select(page);
    await h.segment(page,'B').tap();
    await active(page,'B');
    await h.openDay(page,'A');
    await expect(page.locator('.sel-actions, .picked, .dialog.on')).toHaveCount(0);
  });
});
