const { defineConfig } = require('@playwright/test')

const touch = { hasTouch: true, isMobile: true }

// The target modes, plus Safari on a phone in landscape, where the address
// and tab bars leave very little height. Uses the installed Google Chrome, no browser download.
module.exports = defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 6,
  use: { baseURL: 'http://localhost:3031', channel: 'chrome' },
  webServer: {
    command: 'npm run build && npx http-server -p 3031 -c-1 -s',
    url: 'http://localhost:3031',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'browser', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'phone-portrait',
      use: { viewport: { width: 375, height: 667 }, ...touch },
    },
    {
      name: 'phone-landscape',
      use: { viewport: { width: 667, height: 375 }, ...touch },
    },
    {
      name: 'phone-landscape-safari',
      use: { viewport: { width: 874, height: 272 }, ...touch },
    },
    {
      // iPhone PWA with status bar and home indicator taken off
      name: 'phone-landscape-pwa',
      use: { viewport: { width: 874, height: 320 }, ...touch },
    },
    {
      name: 'tablet-portrait',
      use: { viewport: { width: 820, height: 1180 }, ...touch },
    },
    {
      name: 'tablet-landscape',
      use: { viewport: { width: 1180, height: 820 }, ...touch },
    },
    // 8" Android tablet: 1340x800 at 180 dpi, so 1191x711 for a web page, minus
    // an estimate for system and browser bars. In landscape the browser stays
    // below the 600px height where the tablet sizes start, the PWA is above it.
    {
      name: 'android-8-portrait',
      use: {
        viewport: { width: 711, height: 1010 },
        deviceScaleFactor: 1.125,
        ...touch,
      },
    },
    {
      name: 'android-8-landscape',
      use: {
        viewport: { width: 1191, height: 550 },
        deviceScaleFactor: 1.125,
        ...touch,
      },
    },
    {
      name: 'android-8-landscape-pwa',
      use: {
        viewport: { width: 1191, height: 640 },
        deviceScaleFactor: 1.125,
        ...touch,
      },
    },
  ],
})
