import type { Page, WebSocketRoute } from '@playwright/test';
import { expect, test } from './fixtures';

const FEED = /:4001\/?$/;

/** The 20 prices in the table, joined, to tell whether any of them moved. */
const prices = (page: Page) =>
  page.getByRole('table').locator('tbody td:nth-child(5)').allInnerTexts();

async function expectPricesToMove(page: Page) {
  const before = (await prices(page)).join();
  await expect.poll(async () => (await prices(page)).join()).not.toBe(before);
}

test.describe('live price feed', () => {
  test('streams prices from the feed server over a WebSocket', async ({
    page,
  }) => {
    const socket = page.waitForEvent('websocket', (ws) => FEED.test(ws.url()));
    await page.goto('/en');

    const ws = await socket;
    await ws.waitForEvent('framereceived', {
      predicate: (frame) => String(frame.payload).includes('"type":"ticks"'),
    });
    await expect(page.getByRole('status').getByText('Live')).toBeVisible();
    await expectPricesToMove(page);
  });

  test('flags stale prices when the feed goes silent, then recovers', async ({
    page,
  }) => {
    // Every connection goes through this route. "live" passes it on to the real feed
    // server; "silent" keeps it open but sends nothing, like a stalled server or proxy.
    let mode: 'live' | 'silent' = 'live';
    let current: WebSocketRoute | undefined;
    await page.routeWebSocket(FEED, (ws) => {
      current = ws;
      if (mode === 'live') ws.connectToServer();
    });

    await page.goto('/en');
    await expectPricesToMove(page);

    // Drop the connection; the client reconnects straight into a silent one.
    mode = 'silent';
    await current?.close();
    const banner = page.getByText(
      'Prices are delayed: the feed has stopped sending updates.',
    );
    await expect(banner).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-feed', 'stale');

    // Let the next reconnect through: it must resubscribe and clear the banner.
    mode = 'live';
    await current?.close();
    await expect(banner).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-feed', 'fresh');
    await expectPricesToMove(page);
  });

  test('pauses while offline and resumes when back online', async ({
    page,
    context,
  }) => {
    await page.goto('/en');
    await expectPricesToMove(page);

    await context.setOffline(true);
    await expect(
      page.getByText("You're offline, so live prices are paused."),
    ).toBeVisible();

    await context.setOffline(false);
    await expect(page.locator('html')).toHaveAttribute('data-feed', 'fresh');
    await expectPricesToMove(page);
  });

  test('falls back to the in-browser engine while the feed server is unreachable', async ({
    page,
  }) => {
    // "down" refuses every connection, like a sleeping or missing server.
    let mode: 'down' | 'up' = 'down';
    await page.routeWebSocket(FEED, (ws) => {
      if (mode === 'up') ws.connectToServer();
      else void ws.close({ code: 1011 });
    });
    const status = page
      .getByRole('status')
      .filter({ hasText: 'Price feed status' });

    await page.goto('/en');
    await expect(status).toHaveAttribute(
      'title',
      /Can't reach the market feed server/,
    );
    await expect(page.getByText(/feed server isn't reachable/)).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-feed', 'fresh');
    await expectPricesToMove(page);

    // The socket keeps retrying (with backoff) and takes over once the server is back.
    mode = 'up';
    await expect(status).toHaveAttribute(
      'title',
      /from the market feed server over WebSocket/,
      {
        timeout: 30_000,
      },
    );
    await expectPricesToMove(page);
  });
});
