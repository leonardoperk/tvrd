// @ts-check
const { expect } = require('@playwright/test');

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * One plan in test data. `days` are names ("A") or objects with a name and,
 * for version 4, an explicit colour slot.
 * @param {string} id
 * @param {string} name
 * @param {(string | {name: string, color?: number})[]} days
 * @param {number} version
 */
function makePlan(id, name, days, version) {
  return {
    id, name, createdAt: Date.now() - 100 * DAY_MS,
    days: days.map((d, i) => {
      const day = typeof d === 'string' ? { name: d } : d;
      const out = { id: `${id}-d${day.name}`, name: day.name, exercises: [`${id}-e${day.name}`] };
      // Version 3 is the shape before the colour moved onto the day.
      if (version >= 4) out.color = day.color === undefined ? i : day.color;
      return out;
    }),
  };
}

/**
 * A database for the app. One active plan "P" and optional further plans.
 * History entries name a day of the active plan and how many days ago it was trained.
 * @param {{
 *   days?: (string | {name: string, color?: number})[],
 *   version?: number,
 *   history?: {day: string, daysAgo: number}[],
 *   otherPlans?: {id: string, name: string, days: (string | {name: string, color?: number})[]}[],
 *   pausedDay?: string,
 * }} [opts]
 */
function makeDb({ days = ['A', 'B', 'C'], version = 4, history = [], otherPlans = [], pausedDay } = {}) {
  const plans = [makePlan('p1', 'P', days, version), ...otherPlans.map(p => makePlan(p.id, p.name, p.days, version))];
  const exercises = {};
  plans.forEach(p => p.days.forEach(d => {
    exercises[d.exercises[0]] = { name: `Übung ${d.name}`, sets: 3, targetReps: '10', weightStep: 2.5 };
  }));
  const active = plans[0];
  const dayByName = name => active.days.find(d => d.name === name);
  const sets = () => [1, 2, 3].map(() => ({ reps: '10', weight: '50' }));
  const db = {
    version,
    exercises,
    plans: Object.fromEntries(plans.map(p => [p.id, p])),
    activePlanId: active.id,
    // newest first, as the app stores it
    history: [...history].sort((a, b) => a.daysAgo - b.daysAgo).map((h, i) => {
      const day = dayByName(h.day);
      return {
        id: `h${i}`, planId: active.id, dayId: day.id, dayName: day.name,
        date: Date.now() - h.daysAgo * DAY_MS,
        exercises: [{ exId: day.exercises[0], name: `Übung ${day.name}`, sets: sets() }],
      };
    }),
    draftWorkout: null,
  };
  if (pausedDay) {
    const day = dayByName(pausedDay);
    db.draftWorkout = {
      workoutState: {
        dayId: day.id, dayName: day.name, startTime: Date.now() - 10 * 60 * 1000, backlogDate: null,
        exercises: [{
          exId: day.exercises[0], name: `Übung ${day.name}`, targetReps: '10', weightStep: 2.5, restSeconds: 90,
          // two logged sets, one open
          sets: [
            { reps: 10, weight: 50, done: true },
            { reps: 10, weight: 50, done: true },
            { reps: '', weight: '', done: false },
          ],
          lastSets: [],
        }],
      },
      timerSeconds: 600, savedAt: Date.now(), paused: true, rest: null,
    };
  }
  return db;
}

/**
 * Writes the database before the app loads. Only once per tab, so a reload
 * keeps what the app saved in between.
 * @param {import('@playwright/test').Page} page
 * @param {object} db
 */
async function seed(page, db) {
  await page.addInitScript(data => {
    if (sessionStorage.getItem('tvrd_test_seeded')) return;
    localStorage.setItem('tvrd_db', data);
    sessionStorage.setItem('tvrd_test_seeded', '1');
  }, JSON.stringify(db));
}

/** @param {import('@playwright/test').Page} page @param {string} screen */
async function openTab(page, screen) {
  await page.locator(`.tabbar-item[data-target="${screen}"]`).tap();
  await expect(page.locator(`#${screen}`)).toHaveClass(/active/);
}

/** @param {import('@playwright/test').Page} page @param {object} db */
async function openPlanWith(page, db) {
  await seed(page, db);
  await page.goto('/');
  await openTab(page, 'screen-plan');
}

/** @param {import('@playwright/test').Page} page */
function dayNames(page) {
  return page.locator('#plan-days .plan-day-block:not(.lift) .plan-day-name').allTextContents();
}

/** @param {import('@playwright/test').Page} page @param {string} name */
function dayCard(page, name) {
  return page.locator('#plan-days .plan-day-block').filter({
    has: page.locator('.plan-day-name', { hasText: new RegExp(`^${name}$`) }),
  });
}

/**
 * The colour slot (1 to 7) a day shows in the Plan tab, read from the card and
 * matched against the app's palette.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function colourOf(page, name) {
  const shown = await dayCard(page, name).evaluate(el => /** @type {HTMLElement} */ (el).style.getPropertyValue('--day-color').trim());
  // DAY_PALETTE is a top-level const of the app's script.
  const palette = await page.evaluate('DAY_PALETTE');
  return palette.indexOf(shown) + 1;
}

/**
 * A finger on the page, driven through the browser's input pipeline so that
 * scrolling and the app's touch listeners behave as on a phone.
 * @param {import('@playwright/test').Page} page
 */
async function finger(page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  let pos = { x: 0, y: 0 };
  return {
    async down(x, y) { pos = { x, y }; await send('touchStart', [pos]); },
    async moveTo(x, y, steps = 8) {
      const from = pos;
      for (let i = 1; i <= steps; i++) {
        pos = { x: from.x + (x - from.x) * i / steps, y: from.y + (y - from.y) * i / steps };
        await send('touchMove', [pos]);
        await page.waitForTimeout(16);
      }
    },
    async up() { await send('touchEnd', []); },
  };
}

/** @param {import('@playwright/test').Page} page @param {string} name */
async function headerPoint(page, name) {
  const box = await dayCard(page, name).locator('.plan-day-titles').boundingBox();
  if (!box) throw new Error(`day ${name} has no header`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Presses and holds the header of a day until it lifts. Returns the finger, still down.
 * @param {import('@playwright/test').Page} page @param {string} name
 */
async function hold(page, name) {
  const f = await finger(page);
  const p = await headerPoint(page, name);
  await f.down(p.x, p.y);
  await expect(page.locator('#plan-days .plan-day-block.lift')).toHaveCount(1);
  return { ...f, x: p.x };
}

/**
 * Drags a held day above or below another day. The finger stays down.
 * @param {import('@playwright/test').Page} page
 * @param {Awaited<ReturnType<typeof hold>>} f
 * @param {'above' | 'below'} where @param {string} target
 */
async function dragTo(page, f, where, target) {
  const box = await dayCard(page, target).boundingBox();
  if (!box) throw new Error(`day ${target} is not visible`);
  await f.moveTo(f.x, where === 'above' ? box.y + 3 : box.y + box.height - 3);
}

/** Waits until a drop has been applied and the Plan tab is rendered again. @param {import('@playwright/test').Page} page */
async function dropped(page) {
  await expect(page.locator('#plan-days .plan-day-block.lift')).toHaveCount(0);
  await expect(page.locator('#plan-days .plan-day-ph')).toHaveCount(0);
}

/**
 * Press and hold a day, drag it above or below another day and release.
 * @param {import('@playwright/test').Page} page
 * @param {string} name @param {'above' | 'below'} where @param {string} target
 */
async function moveDay(page, name, where, target) {
  const f = await hold(page, name);
  await dragTo(page, f, where, target);
  await f.up();
  await dropped(page);
}

module.exports = { makeDb, seed, openTab, openPlanWith, dayNames, dayCard, colourOf, finger, headerPoint, hold, dragTo, dropped, moveDay };
