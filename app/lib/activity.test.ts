import { describe, expect, it } from 'vitest';
import {
  mergeActivity,
  parseStarEvents,
  parseViews,
  RECENT_VIEWS_LIMIT,
  recordStarEvent,
  recordView,
  serializeStarEvents,
  serializeViews,
} from '@/app/lib/activity';

const T = 1_765_000_000_000; // a whole second, so it survives the seconds encoding

describe('recently viewed cookie', () => {
  it('round-trips, newest first', () => {
    const views = recordView(recordView([], 'AAPL', T), 'EMAAR.AE', T + 60_000);
    expect(views.map((v) => v.symbol)).toEqual(['EMAAR.AE', 'AAPL']);
    expect(parseViews(serializeViews(views))).toEqual(views);
  });

  it('moves a revisited stock to the front instead of repeating it', () => {
    const views = recordView(
      recordView(recordView([], 'AAPL', T), 'MSFT', T + 1000),
      'AAPL',
      T + 2000,
    );
    expect(views.map((v) => v.symbol)).toEqual(['AAPL', 'MSFT']);
  });

  it('keeps only the most recent views', () => {
    let views = parseViews('');
    for (const [i, symbol] of [
      'AAPL',
      'MSFT',
      'NVDA',
      'AMZN',
      'GOOGL',
      'META',
      'TSLA',
      'JPM',
      'V',
      'MA',
      'KO',
      'PEP',
      'NKE',
    ].entries()) {
      views = recordView(views, symbol, T + i * 1000);
    }
    expect(views).toHaveLength(RECENT_VIEWS_LIMIT);
    expect(views[0]?.symbol).toBe('NKE');
  });

  it('drops unknown symbols, bad times, duplicates and junk', () => {
    const raw =
      'AAPL:1765000000|NOPE:1765000000|MSFT:soon|AAPL:1764000000||%%|NVDA';
    expect(parseViews(raw).map((v) => v.symbol)).toEqual(['AAPL']);
    expect(parseViews(undefined)).toEqual([]);
  });

  it('reads a percent-encoded value', () => {
    expect(parseViews('AAPL%3A1765000000')).toEqual([
      { kind: 'view', symbol: 'AAPL', at: T },
    ]);
  });
});

describe('watchlist activity cookie', () => {
  it('round-trips star and unstar events', () => {
    const events = recordStarEvent([{ kind: 'star', symbol: 'AAPL', at: T }], {
      kind: 'unstar',
      symbol: 'MSFT',
      at: T + 5 * 60_000,
    });
    expect(parseStarEvents(serializeStarEvents(events))).toEqual(events);
  });

  it('collapses quick toggles of the same star to the final state', () => {
    const starred = recordStarEvent([], {
      kind: 'star',
      symbol: 'AAPL',
      at: T,
    });
    const toggled = recordStarEvent(starred, {
      kind: 'unstar',
      symbol: 'AAPL',
      at: T + 10_000,
    });
    expect(toggled).toEqual([
      { kind: 'unstar', symbol: 'AAPL', at: T + 10_000 },
    ]);

    const later = recordStarEvent(starred, {
      kind: 'unstar',
      symbol: 'AAPL',
      at: T + 10 * 60_000,
    });
    expect(later).toHaveLength(2);
  });

  it('ignores unknown kinds and symbols', () => {
    expect(parseStarEvents('x:AAPL:1765000000|s:NOPE:1765000000')).toEqual([]);
  });
});

describe('mergeActivity', () => {
  it('interleaves views and watchlist changes by time', () => {
    const merged = mergeActivity(
      [
        { kind: 'view', symbol: 'AAPL', at: T + 3000 },
        { kind: 'view', symbol: 'MSFT', at: T + 1000 },
      ],
      [{ kind: 'star', symbol: 'AAPL', at: T + 2000 }],
      10,
    );
    expect(merged.map((e) => `${e.kind}:${e.symbol}`)).toEqual([
      'view:AAPL',
      'star:AAPL',
      'view:MSFT',
    ]);
    expect(mergeActivity(merged, [], 2)).toHaveLength(2);
  });
});
