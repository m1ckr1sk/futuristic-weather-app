import { defineConfig, devices } from '@playwright/test';

// Browser checks of how the screen looks, against the dev server with Open-Meteo faked.
// Screenshots render a little differently on each operating system, so the committed
// ones (Windows) are compared locally and skipped on CI, where the rest still runs.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // More at once and screenshots can time out waiting for the page to settle.
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  ignoreSnapshots: !!process.env.CI,
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixels: 50, animations: 'disabled' } },
  // Reduced motion draws the background once instead of every frame, so pages settle
  // quickly for screenshots. (?antic= still holds an antic on screen.)
  use: { baseURL: 'http://localhost:3100', reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npx vite --port 3100 --strictPort',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
});
