import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// Automated WCAG 2.1 A/AA checks on every page type, in both languages and both
// themes. Axe can't judge everything (keyboard flow, reading order), which the
// other specs and manual checks cover.
const pages = [
  '/en',
  '/en?market=ae',
  '/en/stocks/AAPL',
  '/en/stocks/AAPL?range=1Y&chart=candle',
  '/en/watchlist',
  '/ar',
  '/ar/stocks/2222.SR',
  '/ar/watchlist',
];

for (const theme of ['dark', 'light'] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
    });

    for (const path of pages) {
      test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        const summary = violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(' '))
              .join('\n  ')}`,
        );
        expect(summary, summary.join('\n')).toEqual([]);
      });
    }
  });
}
