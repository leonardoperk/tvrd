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

test.describe('Active states are neutral', () => {
  test('Selected tab is neutral', async ({ page }) => {
    await h.seed(page, h.makeDb({ days: ['A', 'B', 'C'] }));
    await page.goto('/');
    await h.openTab(page, 'screen-analytics');
    const tab = page.locator('#tabbar .tab', { hasText: 'Statistik' });
    await expectNeutralMark(page, tab);
    // the other tabs carry no mark
    for (const name of ['Start', 'Tage', 'Plan']) {
      // poll: the tab that was selected before fades out for a moment
      const other = page.locator('#tabbar .tab', { hasText: name });
      await expect.poll(async () => (await h.paint(other))[0]).toBe('rgba(0, 0, 0, 0)');
    }
  });
});
