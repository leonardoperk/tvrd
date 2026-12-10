// @ts-check
// Counter-test only: proves that a red check blocks the merge. Never meant to be merged.
const { test, expect } = require('@playwright/test');

test('counter-test: this test fails on purpose', async () => {
  expect(1).toBe(2);
});
