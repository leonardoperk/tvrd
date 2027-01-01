// @ts-check
const { defineConfig } = require('@playwright/test');

const PORT = 4173;

module.exports = defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  retries: 0,
  // On GitHub the extra reporter marks failed tests directly in the pull request.
  reporter: process.env.CI ? [['list'], ['github'], ['./scripts/scenario-parity.js']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // tvrd targets the iPhone at 375 px. Safari specifics stay with the manual iPhone test.
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    locale: 'de-AT',
    timezoneId: 'Europe/Vienna',
    // The service worker would serve cached files and hide the code under test.
    serviceWorkers: 'block',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    // Bound to 127.0.0.1 so the server is not reachable from the network.
    command: `npx serve -l tcp://127.0.0.1:${PORT} -n -L --no-port-switching .`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
