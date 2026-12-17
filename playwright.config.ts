import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the production build (`pnpm build` first), with prices
// pushed by the real mock feed server, as `pnpm start` runs it. The app uses port 3100 to
// keep clear of `pnpm dev`; the feed must be on 4001, where the build looks for it, so a
// local run reuses a feed that `pnpm dev` already started. Tests never stop the feed:
// connection failures are simulated per page (see e2e/live-feed.spec.ts).
const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // One `next start` serves every browser, and each overview page prefetches
  // twenty stock pages. More workers than this make the server, not the app, the
  // thing under test.
  workers: process.env.CI ? 2 : 4,
  // Client navigations wait on a server render; 5 s is too tight on a busy runner.
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'pnpm feed',
      url: 'http://localhost:4001/health',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `pnpm exec next start -p ${PORT}`,
      url: `http://localhost:${PORT}/en`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
