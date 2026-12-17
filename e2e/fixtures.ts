import { test as base, type Page } from '@playwright/test';

// The shell marks <html data-feed> from an effect, so its presence means React
// has hydrated. Clicking earlier can land on a menu or link that isn't wired yet.
async function hydrated(page: Page) {
  await page.locator('html[data-feed]').waitFor({ state: 'attached' });
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (...args) => {
      const response = await goto(...args);
      if (response?.ok()) await hydrated(page);
      return response;
    };
    page.reload = async (...args) => {
      const response = await reload(...args);
      if (response?.ok()) await hydrated(page);
      return response;
    };
    await provide(page);
  },
});

export { expect } from '@playwright/test';
