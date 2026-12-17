import { expect, test } from './fixtures';

test('switches to Arabic, right to left, on the same page', async ({
  page,
}) => {
  await page.goto('/en?market=ae');
  await page.getByRole('button', { name: /Language/ }).click();
  await page.getByRole('link', { name: 'العربية' }).click();

  await expect(page).toHaveURL(/\/ar\?market=ae$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(
    page.getByRole('heading', { level: 1, name: 'نظرة عامة على السوق' }),
  ).toBeVisible();

  // Links keep the language, and a bare URL remembers the choice.
  const href = await page
    .getByRole('table')
    .locator('tbody tr a')
    .first()
    .getAttribute('href');
  expect(href).toMatch(/^\/ar\/stocks\//);
  await page.goto('/watchlist');
  await expect(page).toHaveURL(/\/ar\/watchlist$/);
});

test('picks Arabic for an Arabic browser', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'ar-AE' });
  const page = await context.newPage();
  await page.goto('/stocks/2222.SR');
  await expect(page).toHaveURL(/\/ar\/stocks\/2222\.SR$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await context.close();
});
