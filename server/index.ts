import { startMarketServer } from '@/server/market-server';

const list = (value: string | undefined) =>
  value
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean);

async function main() {
  // PORT is what hosts such as Render assign; MARKET_FEED_PORT wins for local setups.
  const port = Number(process.env.MARKET_FEED_PORT ?? process.env.PORT ?? 4001);
  const allowedOrigins = list(process.env.MARKET_FEED_ALLOWED_ORIGINS);
  const maxClients = Number(process.env.MARKET_FEED_MAX_CLIENTS) || undefined;

  const server = await startMarketServer({
    port,
    allowedOrigins: allowedOrigins?.length ? allowedOrigins : undefined,
    limits: maxClients ? { maxClients } : undefined,
    log: (message) => console.log(`[market-feed] ${message}`),
  });
  console.log(
    `[market-feed] streaming simulated prices on ws://localhost:${server.port} (health: http://localhost:${server.port}/health)`,
  );

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    await server.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('[market-feed] failed to start:', error);
  process.exit(1);
});
