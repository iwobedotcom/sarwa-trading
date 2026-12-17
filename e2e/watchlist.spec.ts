import { expect, test } from './fixtures';

test('stars a stock everywhere, records it, and unstars it', async ({
  page,
}) => {
  await page.goto('/en/stocks/AAPL');
  const star = page.getByRole('button', { name: 'Watch AAPL' });
  // The star flips at once; wait for the Server Action to save it before reloading.
  const saved = page.waitForResponse((r) => r.request().method() === 'POST');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await saved;

  // The sidebar count and the watchlist page agree after a reload.
  await page.reload();
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: /Watchlist/ })).toContainText('1');

  await nav.getByRole('link', { name: /Watchlist/ }).click();
  await expect(page).toHaveURL(/\/en\/watchlist$/);
  await expect(
    page.getByRole('heading', { name: 'Starred stocks' }),
  ).toBeVisible();
  const activity = page.locator('section', {
    has: page.getByRole('heading', { name: 'Your activity' }),
  });
  await expect(activity).toContainText('Starred AAPL');
  await expect(activity).toContainText('Viewed AAPL');

  await page.getByRole('button', { name: 'Watch AAPL' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your watchlist is empty' }),
  ).toBeVisible();
});

test('shows recently viewed stocks on the overview', async ({ page }) => {
  await page.goto('/en');
  await expect(
    page.getByRole('heading', { name: 'Recently viewed' }),
  ).toHaveCount(0);

  // A view is recorded once the page is interactive.
  const viewed = async (symbol: string) => {
    await page.goto(`/en/stocks/${symbol}`);
    await expect
      .poll(async () =>
        (await page.context().cookies()).find((c) => c.name === 'sarwa-recent'),
      )
      .toMatchObject({ value: expect.stringContaining(symbol) });
  };
  await viewed('EMAAR.AE');
  await viewed('7203.T');
  await page.goto('/en');
  const recent = page.locator('section', {
    has: page.getByRole('heading', { name: 'Recently viewed' }),
  });
  await expect(recent.getByRole('link')).toHaveText([/7203\.T/, /EMAAR\.AE/]);

  await recent.getByRole('button', { name: 'Clear recently viewed' }).click();
  await expect(recent).toHaveCount(0);
});
