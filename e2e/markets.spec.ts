import { expect, test } from './fixtures';

test.describe('market overview', () => {
  test('opens in English and streams live prices', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Market overview' }),
    ).toBeVisible();
    await expect(page.getByRole('status').getByText('Live')).toBeVisible();

    const table = page.getByRole('table');
    await expect(table.getByRole('row')).toHaveCount(21); // header + 20 rows
    const prices = () => table.locator('tbody td:nth-child(5)').allInnerTexts();
    const before = (await prices()).join();
    await expect
      .poll(async () => (await prices()).join(), {
        timeout: 10_000,
      })
      .not.toBe(before);
  });

  test('switches market from the dropdown, keeping it in the URL', async ({
    page,
  }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: /Market:/ }).click();
    await page.getByRole('link', { name: /United Arab Emirates/ }).click();

    await expect(page).toHaveURL(/market=ae/);
    await expect(
      page.getByRole('heading', { name: 'United Arab Emirates' }),
    ).toBeVisible();
    await expect(
      page.getByRole('table').locator('tbody tr').first(),
    ).toContainText('AED');
  });

  test('sorts and paginates through the URL', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('link', { name: 'Price' }).click();
    await expect(page).toHaveURL(/sort=price&dir=desc/);
    await expect(
      page.getByRole('columnheader', { name: 'Price' }),
    ).toHaveAttribute('aria-sort', 'descending');

    await page
      .getByRole('navigation', { name: 'Pagination' })
      .getByRole('link', { name: '2', exact: true })
      .click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText(/showing 21–40/)).toBeVisible();
  });
});
