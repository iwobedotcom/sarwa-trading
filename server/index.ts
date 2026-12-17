import { startMarketServer } from '@/server/market-server';

async function main() {
  const port = Number(process.env.MARKET_FEED_PORT ?? 4001);
  const server = await startMarketServer({
    port,
    log: (message) => console.log(`[market-feed] ${message}`),
  });
  console.log(
    `[market-feed] streaming simulated prices on ws://localhost:${server.port}`,
  );

  const shutdown = async () => {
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
