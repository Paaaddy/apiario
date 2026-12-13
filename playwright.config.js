import { defineConfig, devices } from '@playwright/test'

const PORT = 4317
const BASE_URL = `http://127.0.0.1:${PORT}`
const PREVIEW = `npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`

// CI checks the exact `dist` that `npm run verify` just built and that the
// deploy job publishes. Locally there may be no build, or a stale one.
const SERVE = process.env.CI ? PREVIEW : `npm run build -- --base / && ${PREVIEW}`

export default defineConfig({
  testDir: './e2e',
  // Not `.test.js` or `.spec.js`: Vitest collects those and has no browser.
  testMatch: '**/*.e2e.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 60_000,
  workers: process.env.CI ? 2 : 1,
  reporter: [['list']],
  use: {
    ...devices['Pixel 7'],
    baseURL: BASE_URL,
    // Hosts without Playwright's own browser build (e.g. a Raspberry Pi with system Chromium).
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
    // A cached shell from an earlier build would be audited in place of this one.
    serviceWorkers: 'block',
    // Contrast measured halfway through a fade is not the contrast users read at.
    reducedMotion: 'reduce',
  },
  webServer: {
    command: SERVE,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
