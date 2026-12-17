// Tells other open tabs that the watchlist changed. The cookie is shared between tabs, but
// only the tab that changed it re-renders; the others refresh when they hear about it.

const CHANNEL = 'sarwa-watchlist';

export type WatchlistChange = { symbol: string; starred: boolean };

const supported = () => typeof BroadcastChannel !== 'undefined';

export function announceWatchlistChange(change: WatchlistChange) {
  if (!supported()) return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(change);
  channel.close();
}

/** Calls `onChange` when another tab changes the watchlist. Returns an unsubscribe. */
export function onWatchlistChange(onChange: (change: WatchlistChange) => void) {
  if (!supported()) return () => {};
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = (event: MessageEvent<WatchlistChange>) =>
    onChange(event.data);
  return () => channel.close();
}
