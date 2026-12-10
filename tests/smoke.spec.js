// @ts-check
const { test, expect } = require('@playwright/test');

test('app loads without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');

  await expect(page.locator('#screen-home')).toHaveClass(/active/);
  expect(errors).toEqual([]);
});
