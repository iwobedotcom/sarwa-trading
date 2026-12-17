import { expect, test } from './fixtures';

test.describe('stock detail', () => {
  test('opens from the table and changes the chart range', async ({ page }) => {
    await page.goto('/en');
    const first = page.getByRole('table').locator('tbody tr a').first();
    const symbol = (await first.innerText()).trim();
    await first.click();

    await expect(page).toHaveURL(new RegExp(`/en/stocks/${symbol}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(symbol);
    const chart = page.getByRole('figure', {
      name: new RegExp(`${symbol} chart`),
    });
    await expect(chart.locator('canvas').first()).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Time range' })
      .getByRole('link', { name: '1W' })
      .click();
    await expect(page).toHaveURL(/range=1W/);
    await expect(chart).toHaveAccessibleName(/past week/i);
  });

  test('canonicalizes a lower-case ticker and 404s an unknown one', async ({
    page,
  }) => {
    await page.goto('/en/stocks/emaar.ae');
    await expect(page).toHaveURL(/\/en\/stocks\/EMAAR\.AE$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'EMAAR.AE',
    );

    await page.goto('/en/stocks/NOPE');
    await expect(
      page.getByRole('heading', { name: 'Stock not found' }),
    ).toBeVisible();
  });
});
